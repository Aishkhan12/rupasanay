import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException, UnauthorizedException, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model, Types } from 'mongoose';
import { GAME_TYPE_RATE_ALIASES } from '../bids/game-type-alias.constants';
import { AmountService } from '../common/firebase/amount.service';
import { GameTypeRateService } from '../game-type-rates/game-type-rate.service';
import { NotificationService } from '../notifications/notification.service';
import { BalanceLedger, BalanceLedgerDocument, TransactionType } from './balance-ledger.schema';
import { BankDetails, BankDetailsDocument } from './bank-details.schema';
import { AddDeductBalanceDto, BalanceAction } from './dto/add-deduct-balance.dto';
import { AdminChangePasswordDto } from './dto/admin-change-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateBankDetailsDto } from './dto/create-bank-details.dto';
import { CreateUpiDetailsDto } from './dto/create-upi-details.dto';
import { CreateWithdrawalRequestDto } from './dto/create-withdrawal-request.dto';
import { ForgetPasswordDto } from './dto/forget-password.dto';
import { LoginPasswordDto } from './dto/login-password.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { RequestOtpDto } from './dto/request-otp.dto';
import { UpdateBankDetailsDto } from './dto/update-bank-details.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateUpiDetailsDto } from './dto/update-upi-details.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { UpiDetails, UpiDetailsDocument } from './upi-details.schema';
import { User, UserDocument, UserStatus, decryptPassword, encryptPassword } from './user.schema';
import { WithdrawalRequest, WithdrawalRequestDocument, WithdrawalStatus } from './withdrawal-request.schema';

interface OtpStore {
  otp: string;
  expiresAt: Date;
  purpose: 'login' | 'forget-password';
}

interface ResetSession {
  verified: boolean;
  expiresAt: Date;
}

@Injectable()
export class UserService {
  // In-memory OTP store (in production, use Redis or database)
  private otpStore: Map<string, OtpStore> = new Map();
  // In-memory reset session store (in production, use Redis or database)
  private resetSessions: Map<string, ResetSession> = new Map();

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(BankDetails.name) private bankDetailsModel: Model<BankDetailsDocument>,
    @InjectModel(UpiDetails.name) private upiDetailsModel: Model<UpiDetailsDocument>,
    @InjectModel(BalanceLedger.name) private balanceLedgerModel: Model<BalanceLedgerDocument>,
    @InjectModel(WithdrawalRequest.name) private withdrawalRequestModel: Model<WithdrawalRequestDocument>,
    private jwtService: JwtService,
    @Inject(forwardRef(() => NotificationService))
    private notificationService: NotificationService,
    private amountService: AmountService,
    private gameTypeRateService: GameTypeRateService,
  ) { }

  // Generate random OTP
  private generateOtp(length: number = 6): string {
    return Math.floor(100000 + Math.random() * 900000).toString().substring(0, length);
  }

  // Build a gameType -> Rate Card name lookup so Passbook/ledger entries always
  // reflect the Rate Card's configured name (and the alias table for game types
  // like group_jodi/group_pana/sp_motor/dp_motor/tp_motor that are priced and
  // labeled like another game type) instead of a hardcoded string.
  private async getGameTypeNameMap(): Promise<Record<string, string>> {
    const rateCards = await this.gameTypeRateService.findAll();
    const nameMap: Record<string, string> = {};
    rateCards.forEach((rateCard) => {
      if (rateCard.gameType) {
        nameMap[rateCard.gameType] = rateCard.name;
      }
    });

    Object.entries(GAME_TYPE_RATE_ALIASES).forEach(([aliasType, targetType]) => {
      if (nameMap[targetType]) {
        nameMap[aliasType] = nameMap[targetType];
      }
    });

    return nameMap;
  }

  // Convert game type enum to readable name using the prefetched Rate Card name map
  private getGameName(gameType: string, gameNameMap: Record<string, string>): string {
    return gameNameMap[gameType] || gameType;
  }

  // Store OTP with expiration (5 minutes)
  private storeOtp(number: string, purpose: 'login' | 'forget-password'): string {
    const otp = this.generateOtp();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
    this.otpStore.set(number, { otp, expiresAt, purpose });
    return otp;
  }

  // Verify OTP
  private verifyOtp(number: string, otp: string, purpose: 'login' | 'forget-password'): boolean {
    const stored = this.otpStore.get(number);
    if (!stored) {
      return false;
    }
    if (stored.purpose !== purpose) {
      return false;
    }
    if (new Date() > stored.expiresAt) {
      this.otpStore.delete(number);
      return false;
    }
    if (stored.otp !== otp) {
      return false;
    }
    // OTP verified, remove it
    this.otpStore.delete(number);
    return true;
  }

  // Create reset session after OTP verification (10 minutes validity)
  private createResetSession(number: string): void {
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    this.resetSessions.set(number, { verified: true, expiresAt });
  }

  // Check if reset session exists and is valid
  private isValidResetSession(number: string): boolean {
    const session = this.resetSessions.get(number);
    if (!session) {
      return false;
    }
    if (new Date() > session.expiresAt) {
      this.resetSessions.delete(number);
      return false;
    }
    return session.verified === true;
  }

  // Clear reset session after password reset
  private clearResetSession(number: string): void {
    this.resetSessions.delete(number);
  }

  async register(registerUserDto: RegisterUserDto): Promise<UserDocument> {
    // Check if user already exists (including soft-deleted users)
    const existingUser = await this.userModel.findOne({ number: registerUserDto.number });
    if (existingUser) {
      throw new ConflictException('User with this number already exists');
    }

    const user = new this.userModel({
      ...registerUserDto,
      whatsappNumber: registerUserDto.number, // WhatsApp number same as number
      isDeleted: false, // Explicitly set to false (default, but making it clear)
    });
    return user.save();
  }

  async requestOtp(requestOtpDto: RequestOtpDto): Promise<{ message: string; otp: string }> {
    const user = await this.userModel.findOne({ number: requestOtpDto.number, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const otp = this.storeOtp(requestOtpDto.number, 'login');

    // In production, send OTP via SMS/WhatsApp API here
    // For now, returning OTP in response (remove in production)
    return {
      message: 'OTP sent successfully',
      otp, // Remove this in production
    };
  }

  async verifyOtpLogin(verifyOtpDto: VerifyOtpDto): Promise<{ user: any; message: string; access_token: string }> {
    const user = await this.userModel.findOne({ number: verifyOtpDto.number, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isValid = this.verifyOtp(verifyOtpDto.number, verifyOtpDto.otp, 'login');
    if (!isValid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // Mark user as verified after a valid OTP.
    if (!user.isVerified) {
      user.isVerified = true;
    }

    // Get balance from Firebase
    const balance = await this.amountService.getBalance(user._id.toString());

    // Generate JWT token
    const payload = { number: user.number, sub: user._id.toString(), role: user.role || 'user', type: 'user' };
    const access_token = this.jwtService.sign(payload);

    // Record the login only after every login step succeeds.
    user.lastLoginAt = new Date();
    await user.save();

    // Remove password from response
    const { password, ...userWithoutPassword } = user.toObject();

    return {
      user: {
        ...userWithoutPassword,
        balance,
      },
      message: 'Login successful',
      access_token,
    };
  }

  async loginWithPassword(loginPasswordDto: LoginPasswordDto): Promise<{ user: any; message: string; access_token: string }> {
    const user = await this.userModel
      .findOne({ number: loginPasswordDto.number, isDeleted: false })
      .select('+encryptedPassword');
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginPasswordDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Backfill reversible encryption for older accounts.
    if (!user.encryptedPassword) {
      user.encryptedPassword = encryptPassword(loginPasswordDto.password);
    }

    // Get balance from Firebase
    const balance = await this.amountService.getBalance(user._id.toString());

    // Generate JWT token
    const payload = { number: user.number, sub: user._id.toString(), role: user.role || 'user', type: 'user' };
    const access_token = this.jwtService.sign(payload);

    // Record the login only after every login step succeeds.
    user.lastLoginAt = new Date();
    await user.save();

    // Remove password from response
    const { password, encryptedPassword, ...userWithoutPassword } = user.toObject();

    return {
      user: {
        ...userWithoutPassword,
        balance,
      },
      message: 'Login successful',
      access_token,
    };
  }

  async requestForgetPasswordOtp(requestOtpDto: RequestOtpDto): Promise<{ message: string; otp: string }> {
    const user = await this.userModel.findOne({ number: requestOtpDto.number, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const otp = this.storeOtp(requestOtpDto.number, 'forget-password');

    // In production, send OTP via SMS/WhatsApp API here
    // For now, returning OTP in response (remove in production)
    return {
      message: 'OTP sent successfully',
      otp, // Remove this in production
    };
  }

  async verifyOtpForPasswordReset(verifyOtpDto: VerifyOtpDto): Promise<{ message: string }> {
    const user = await this.userModel.findOne({ number: verifyOtpDto.number, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isValid = this.verifyOtp(verifyOtpDto.number, verifyOtpDto.otp, 'forget-password');
    if (!isValid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // Create reset session
    this.createResetSession(verifyOtpDto.number);

    return {
      message: 'OTP verified successfully. You can now reset your password.',
    };
  }

  async forgetPassword(forgetPasswordDto: ForgetPasswordDto): Promise<{ message: string }> {
    const user = await this.userModel.findOne({ number: forgetPasswordDto.number, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if reset session exists and is valid
    if (!this.isValidResetSession(forgetPasswordDto.number)) {
      throw new UnauthorizedException('OTP verification required. Please verify OTP first.');
    }

    // Validate password and confirm password match
    if (forgetPasswordDto.password !== forgetPasswordDto.cpassword) {
      throw new BadRequestException('Password and confirm password do not match');
    }

    // Update password
    user.password = forgetPasswordDto.password;
    await user.save();

    // Clear reset session after successful password reset
    this.clearResetSession(forgetPasswordDto.number);

    return {
      message: 'Password reset successfully',
    };
  }

  async changePassword(changePasswordDto: ChangePasswordDto): Promise<{ message: string }> {
    const user = await this.userModel.findOne({ number: changePasswordDto.number, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify old password
    const isOldPasswordValid = await bcrypt.compare(changePasswordDto.oldPassword, user.password);
    if (!isOldPasswordValid) {
      throw new UnauthorizedException('Invalid old password');
    }

    // Validate new password and confirm password match
    if (changePasswordDto.newPassword !== changePasswordDto.cpassword) {
      throw new BadRequestException('New password and confirm password do not match');
    }

    // Check if new password is different from old password
    const isSamePassword = await bcrypt.compare(changePasswordDto.newPassword, user.password);
    if (isSamePassword) {
      throw new BadRequestException('New password must be different from old password');
    }

    // Update password
    user.password = changePasswordDto.newPassword;
    await user.save();

    return {
      message: 'Password changed successfully',
    };
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<UserDocument> {
    const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update fields
    if (updateProfileDto.name) {
      user.name = updateProfileDto.name;
    }
    if (updateProfileDto.whatsappNumber) {
      user.whatsappNumber = updateProfileDto.whatsappNumber;
    }

    return user.save();
  }

  async findByNumber(number: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ number, isDeleted: false });
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ _id: id, isDeleted: false }).select('-password');
  }

  // Get user balance from Firebase
  async getUserBalance(userId: string): Promise<number> {
    return this.amountService.getBalance(userId);
  }

  async updateStatus(userId: string, updateStatusDto: UpdateStatusDto): Promise<UserDocument> {
    const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.status = updateStatusDto.status;
    if (updateStatusDto.status === UserStatus.INACTIVE) {
      if (!user.inactiveAt) {
        user.inactiveAt = new Date();
      }
    } else {
      user.inactiveAt = null;
    }
    return user.save();
  }

  async changePasswordById(userId: string, adminChangePasswordDto: AdminChangePasswordDto): Promise<{ message: string }> {
    const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate password and confirm password match
    if (adminChangePasswordDto.password !== adminChangePasswordDto.cpassword) {
      throw new BadRequestException('Password and confirm password do not match');
    }

    // Update password
    user.password = adminChangePasswordDto.password;
    await user.save();

    return {
      message: 'User password changed successfully',
    };
  }

  async revealPassword(userId: string): Promise<{ password: string }> {
    const user = await this.userModel
      .findOne({ _id: userId, isDeleted: false })
      .select('+encryptedPassword');
    if (!user) {
      throw new NotFoundException('User not found');
    }
    if (!user.encryptedPassword) {
      throw new NotFoundException('Password not available for this user. Ask them to reset or change their password first.');
    }

    return { password: decryptPassword(user.encryptedPassword) };
  }

  // Bank Details Methods
  async createBankDetails(userId: string, createBankDetailsDto: CreateBankDetailsDto): Promise<BankDetailsDocument> {
    // Check if user exists
    const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if bank details already exist for this user
    const existingBankDetails = await this.bankDetailsModel.findOne({ userId: Types.ObjectId.createFromHexString(userId) });
    if (existingBankDetails) {
      // Update existing bank details
      existingBankDetails.bankName = createBankDetailsDto.bankName;
      existingBankDetails.accountHolderName = createBankDetailsDto.accountHolderName;
      existingBankDetails.accountNumber = createBankDetailsDto.accountNumber;
      existingBankDetails.ifscCode = createBankDetailsDto.ifscCode.toUpperCase();
      return existingBankDetails.save();
    }

    // Create new bank details
    const bankDetails = new this.bankDetailsModel({
      userId: Types.ObjectId.createFromHexString(userId),
      ...createBankDetailsDto,
      ifscCode: createBankDetailsDto.ifscCode.toUpperCase(),
    });
    return bankDetails.save();
  }

  async getBankDetails(userId: string): Promise<BankDetailsDocument | null> {
    return this.bankDetailsModel.findOne({ userId: Types.ObjectId.createFromHexString(userId) });
  }

  async getBankDetailsById(userId: string, adminAccess: boolean = false): Promise<BankDetailsDocument | null> {
    // Check if user exists (for admin access)
    if (adminAccess) {
      const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
      if (!user) {
        throw new NotFoundException('User not found');
      }
    }
    return this.bankDetailsModel.findOne({ userId }).populate('userId', 'name number');
  }

  async updateBankDetails(userId: string, updateBankDetailsDto: UpdateBankDetailsDto): Promise<BankDetailsDocument> {
    const bankDetails = await this.bankDetailsModel.findOne({ userId: Types.ObjectId.createFromHexString(userId) });
    if (!bankDetails) {
      throw new NotFoundException('Bank details not found');
    }

    // Update fields
    if (updateBankDetailsDto.bankName) {
      bankDetails.bankName = updateBankDetailsDto.bankName;
    }
    if (updateBankDetailsDto.accountHolderName) {
      bankDetails.accountHolderName = updateBankDetailsDto.accountHolderName;
    }
    if (updateBankDetailsDto.accountNumber) {
      bankDetails.accountNumber = updateBankDetailsDto.accountNumber;
    }
    if (updateBankDetailsDto.ifscCode) {
      bankDetails.ifscCode = updateBankDetailsDto.ifscCode.toUpperCase();
    }

    return bankDetails.save();
  }

  async deleteBankDetails(userId: string): Promise<{ message: string }> {
    const bankDetails = await this.bankDetailsModel.findOne({ userId: Types.ObjectId.createFromHexString(userId) });
    if (!bankDetails) {
      throw new NotFoundException('Bank details not found');
    }

    await this.bankDetailsModel.deleteOne({ userId });
    return {
      message: 'Bank details deleted successfully',
    };
  }

  // UPI Details Methods
  async createUpiDetails(userId: string, createUpiDetailsDto: CreateUpiDetailsDto): Promise<UpiDetailsDocument> {
    // Check if user exists
    const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if UPI details already exist for this user
    const existingUpiDetails = await this.upiDetailsModel.findOne({ userId });
    if (existingUpiDetails) {
      // Update existing UPI details
      existingUpiDetails.upiName = createUpiDetailsDto.upiName;
      // Store as lowercase if it's a UPI ID (contains @), otherwise keep as is (for mobile number)
      existingUpiDetails.upiId = createUpiDetailsDto.upiId.includes('@')
        ? createUpiDetailsDto.upiId.toLowerCase()
        : createUpiDetailsDto.upiId;
      if (createUpiDetailsDto.paymentMethod) {
        existingUpiDetails.paymentMethod = createUpiDetailsDto.paymentMethod;
      }
      return existingUpiDetails.save();
    }

    // Create new UPI details
    const upiDetails = new this.upiDetailsModel({
      userId: Types.ObjectId.createFromHexString(userId),
      upiName: createUpiDetailsDto.upiName,
      // Store as lowercase if it's a UPI ID (contains @), otherwise keep as is (for mobile number)
      upiId: createUpiDetailsDto.upiId.includes('@')
        ? createUpiDetailsDto.upiId.toLowerCase()
        : createUpiDetailsDto.upiId,
      paymentMethod: createUpiDetailsDto.paymentMethod || null,
    });
    return upiDetails.save();
  }

  async getUpiDetails(userId: string): Promise<UpiDetailsDocument | null> {
    return this.upiDetailsModel.findOne({ userId: Types.ObjectId.createFromHexString(userId) });
  }

  async getUpiDetailsById(userId: string, adminAccess: boolean = false): Promise<UpiDetailsDocument | null> {
    // Check if user exists (for admin access)
    if (adminAccess) {
      const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
      if (!user) {
        throw new NotFoundException('User not found');
      }
    }
    return this.upiDetailsModel.findOne({ userId }).populate('userId', 'name number');
  }

  async updateUpiDetails(userId: string, updateUpiDetailsDto: UpdateUpiDetailsDto): Promise<UpiDetailsDocument> {
    const upiDetails = await this.upiDetailsModel.findOne({ userId: Types.ObjectId.createFromHexString(userId) });
    if (!upiDetails) {
      throw new NotFoundException('UPI details not found');
    }

    // Update fields
    if (updateUpiDetailsDto.upiName) {
      upiDetails.upiName = updateUpiDetailsDto.upiName;
    }
    if (updateUpiDetailsDto.upiId !== undefined) {
      // Store as lowercase if it's a UPI ID (contains @), otherwise keep as is (for mobile number)
      upiDetails.upiId = updateUpiDetailsDto.upiId.includes('@')
        ? updateUpiDetailsDto.upiId.toLowerCase()
        : updateUpiDetailsDto.upiId;
    }
    if (updateUpiDetailsDto.paymentMethod !== undefined) {
      upiDetails.paymentMethod = updateUpiDetailsDto.paymentMethod || null;
    }

    return upiDetails.save();
  }

  async deleteUpiDetails(userId: string): Promise<{ message: string }> {
    const upiDetails = await this.upiDetailsModel.findOne({ userId: Types.ObjectId.createFromHexString(userId) });
    if (!upiDetails) {
      throw new NotFoundException('UPI details not found');
    }

    await this.upiDetailsModel.deleteOne({ userId });
    return {
      message: 'UPI details deleted successfully',
    };
  }

  // Admin: Get users who successfully placed a bid during the rolling last 24 hours.
  async findActiveGamePlayUsers(
    page: number = 1,
    limit: number = 10,
    search?: string,
  ): Promise<{
    data: any[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
    activeSince: Date;
  }> {
    const activeSince = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // GAME_AMOUNT entries are created only after a user successfully places a bid.
    // createdBy null limits the result to user-initiated gameplay from the app.
    const recentGamePlay = await this.balanceLedgerModel.aggregate([
      {
        $match: {
          particulars: TransactionType.GAME_AMOUNT,
          createdBy: null,
          createdAt: { $gte: activeSince },
        },
      },
      {
        $group: {
          _id: '$userId',
          lastPlayedAt: { $max: '$createdAt' },
          gamePlays24h: { $sum: 1 },
          gameAmount24h: { $sum: '$debit' },
        },
      },
      { $sort: { lastPlayedAt: -1 } },
    ]);

    const userIds = recentGamePlay.map((activity) => activity._id as Types.ObjectId);
    const activityByUserId = new Map(
      recentGamePlay.map((activity) => [activity._id.toString(), activity]),
    );
    // lastLoginAt only updates on an explicit login, not on every session/bid,
    // so it must not gate this list - eligibility is gameplay (userIds) alone.
    const result = await this.findAll(
      page,
      limit,
      search,
      undefined,
      userIds,
    );

    return {
      ...result,
      data: result.data.map((user) => {
        const activity = activityByUserId.get(user._id.toString());

        return {
          ...user,
          lastPlayedAt: activity?.lastPlayedAt || null,
          gamePlays24h: activity?.gamePlays24h || 0,
          gameAmount24h: activity?.gameAmount24h || 0,
        };
      }),
      activeSince,
    };
  }

  // Admin: Get all users with pagination
  /**
   * IDs of all (non-deleted) users, optionally filtered by status. No limit, no lookups.
   */
  async findAllIds(status?: string): Promise<string[]> {
    const filter: any = { isDeleted: false };
    if (status && status !== 'all') {
      filter.status = status;
    }
    const users = await this.userModel.find(filter).select('_id').lean().exec();
    return users.map((user) => user._id.toString());
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    status?: string,
    userIds?: Types.ObjectId[],
    dateFilter?: string,
  ): Promise<{
    data: any[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  }> {
    const skip = (page - 1) * limit;

    // Build match stage
    const matchStage: any = {
      isDeleted: false, // Exclude soft-deleted users by default
    };

    // Search by name or number
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: 'i' } },
        { number: { $regex: search, $options: 'i' } },
        { whatsappNumber: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by status
    if (status && status !== 'all') {
      matchStage.status = status;
    }

    if (userIds) {
      matchStage._id = { $in: userIds };
    }

    // Filter by user registration date (createdAt): today, yesterday, week, month
    if (dateFilter) {
      const dateRange = this.getDateRangeForFilter(dateFilter);
      if (dateRange) {
        matchStage.createdAt = { $gte: dateRange.start, $lte: dateRange.end };
      }
    }

    // Aggregation pipeline
    const pipeline: any[] = [
      { $match: matchStage },
      {
        $lookup: {
          from: 'balance_ledgers',
          localField: '_id',
          foreignField: 'userId',
          as: 'ledgers',
        },
      },
      {
        $addFields: {
          totalDeposits: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$ledgers',
                    as: 'ledger',
                    cond: { $eq: ['$$ledger.particulars', 'Deposit'] },
                  },
                },
                as: 'deposit',
                in: '$$deposit.credit',
              },
            },
          },
        },
      },
      {
        $addFields: {
          totalWithdrawals: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$ledgers',
                    as: 'ledger',
                    cond: { $eq: ['$$ledger.particulars', 'Withdrawal'] },
                  },
                },
                as: 'withdrawal',
                in: '$$withdrawal.debit',
              },
            },
          },
        },
      },
      {
        $addFields: {
          totalGameAmount: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$ledgers',
                    as: 'ledger',
                    cond: { $eq: ['$$ledger.particulars', 'Game Amount'] },
                  },
                },
                as: 'gameAmount',
                in: '$$gameAmount.debit',
              },
            },
          },
        },
      },
      {
        $addFields: {
          totalWonAmount: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$ledgers',
                    as: 'ledger',
                    cond: { $eq: ['$$ledger.particulars', 'Win Amount'] },
                  },
                },
                as: 'winAmount',
                in: '$$winAmount.credit',
              },
            },
          },
        },
      },
      {
        $lookup: {
          from: 'bank_details',
          localField: '_id',
          foreignField: 'userId',
          as: 'bankDetails',
        },
      },
      {
        $unwind: {
          path: '$bankDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
      ...(userIds
        ? [
          {
            $addFields: {
              activityOrder: { $indexOfArray: [userIds, '$_id'] },
            },
          },
        ]
        : []),
      {
        $facet: {
          data: [
            {
              $sort: userIds
                ? { activityOrder: 1 }
                : status === 'inactive'
                  ? { inactiveAt: -1, updatedAt: -1 }
                  : { totalGameAmount: -1, createdAt: -1 },
            },
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                password: 0,
                encryptedPassword: 0,
                ledgers: 0,
                activityOrder: 0,
              },
            },
          ],
          totalCount: [
            { $count: 'count' },
          ],
        },
      },
    ];

    const result = await this.userModel.aggregate(pipeline);

    const totalItems = result[0]?.totalCount[0]?.count || 0;
    const data = result[0]?.data || [];

    // Fetch balance from Firebase for each user
    const dataWithBalance = await Promise.all(
      data.map(async (user) => {
        const balance = await this.amountService.getBalance(user._id.toString());
        return {
          ...user,
          balance,
        };
      })
    );

    return {
      data: dataWithBalance,
      currentPage: page,
      totalPages: Math.ceil(totalItems / limit),
      totalItems,
      limit,
    };
  }

  // Helper: resolve a named filter (today/yesterday/week/month) to a createdAt date range
  private getDateRangeForFilter(dateFilter: string): { start: Date; end: Date } | null {
    const now = new Date();
    let start: Date;
    let end: Date = new Date(now);
    end.setHours(23, 59, 59, 999);

    switch (dateFilter.toLowerCase()) {
      case 'today':
        start = new Date(now);
        start.setHours(0, 0, 0, 0);
        break;

      case 'yesterday':
        start = new Date(now);
        start.setDate(now.getDate() - 1);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setDate(now.getDate() - 1);
        end.setHours(23, 59, 59, 999);
        break;

      case 'week':
        start = new Date(now);
        start.setDate(now.getDate() - 7);
        start.setHours(0, 0, 0, 0);
        break;

      case 'month':
        start = new Date(now);
        start.setMonth(now.getMonth() - 1);
        start.setHours(0, 0, 0, 0);
        break;

      default:
        return null; // No date filter for invalid/'all' value
    }

    return { start, end };
  }

  // Soft delete user
  async softDelete(userId: string): Promise<{ message: string }> {
    const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isDeleted = true;
    await user.save();

    return {
      message: 'User soft deleted successfully',
    };
  }

  // Add or deduct balance
  async addDeductBalance(
    userId: string,
    addDeductBalanceDto: AddDeductBalanceDto,
    adminId?: string,
  ): Promise<{
    message: string;
    user: any;
    previousBalance: number;
    newBalance: number;
    amount: number;
    action: string;
    ledgerId: string;
  }> {
    const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const previousBalance = await this.amountService.getBalance(userId);
    let newBalance: number;
    let debit = 0;
    let credit = 0;
    let particulars: TransactionType;

    if (addDeductBalanceDto.action === BalanceAction.ADD) {
      newBalance = await this.amountService.addBalance(userId, addDeductBalanceDto.amount);
      credit = addDeductBalanceDto.amount;
      particulars = TransactionType.DEPOSIT;
    } else {
      // deduct
      const hasBalance = await this.amountService.hasSufficientBalance(userId, addDeductBalanceDto.amount);
      if (!hasBalance) {
        throw new BadRequestException('Insufficient balance. Cannot deduct more than available balance.');
      }
      newBalance = await this.amountService.deductBalance(userId, addDeductBalanceDto.amount);
      debit = addDeductBalanceDto.amount;
      particulars = TransactionType.WITHDRAWAL;
    }

    // Create ledger entry
    const ledgerEntry = new this.balanceLedgerModel({
      userId: user._id,
      particulars,
      debit,
      credit,
      balance: newBalance,
      createdBy: adminId || null,
    });
    await ledgerEntry.save();

    // Send notification if deposit (balance added)
    if (addDeductBalanceDto.action === BalanceAction.ADD) {
      try {
        const notificationBody = `deposit of rs ${addDeductBalanceDto.amount} successful`;
        await this.notificationService.sendPushNotification(
          user._id.toString(),
          'Deposit Successful',
          notificationBody,
          {
            type: 'DEPOSITE',
            amount: addDeductBalanceDto.amount.toString(),
            ledgerId: ledgerEntry._id.toString(),
          }
        );
      } catch (error) {
        console.error('Failed to send deposit notification:', error);
        // Don't throw, continue with normal flow
      }
    } else {
      // Send notification if balance deducted
      try {
        const notificationBody = `deduction of rs ${addDeductBalanceDto.amount} successful`;
        await this.notificationService.sendPushNotification(
          user._id.toString(),
          'Balance Deducted',
          notificationBody,
          {
            type: 'DEDUCT',
            amount: addDeductBalanceDto.amount.toString(),
            ledgerId: ledgerEntry._id.toString(),
          }
        );
      } catch (error) {
        console.error('Failed to send deduction notification:', error);
        // Don't throw, continue with normal flow
      }
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user.toObject();

    return {
      message: `Balance ${addDeductBalanceDto.action === BalanceAction.ADD ? 'added' : 'deducted'} successfully`,
      user: userWithoutPassword,
      previousBalance,
      newBalance,
      amount: addDeductBalanceDto.amount,
      action: addDeductBalanceDto.action,
      ledgerId: ledgerEntry._id.toString(),
    };
  }

  // Get ledgers for a specific user
  async getUserLedgers(
    userId: string,
    query: {
      page?: number;
      limit?: number;
      particulars?: TransactionType;
    },
  ): Promise<{
    data: any[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  }> {
    // Verify user exists
    const user = await this.userModel.findOne({ _id: userId, isDeleted: false });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const filter: any = {
      userId: new Types.ObjectId(userId),
    };

    // Filter by transaction type
    if (query.particulars && query.particulars !== TransactionType.ALL) {
      filter.particulars = query.particulars;
    }

    const count = await this.balanceLedgerModel.countDocuments(filter);
    const transactions = await this.balanceLedgerModel
      .find(filter)
      .populate('userId', 'name number whatsappNumber')
      .populate('createdBy', 'name')
      .populate({
        path: 'bidId',
        select: 'gameType marketId bidTable',
        populate: {
          path: 'marketId',
          select: 'name',
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    const gameNameMap = await this.getGameTypeNameMap();

    // Transform data for frontend
    const data = transactions.map((transaction) => {
      const transactionObj = transaction.toObject() as any;
      const bid = transactionObj.bidId;

      // Extract market name and game name from bid
      let marketName = null;
      let gameName = null;

      if (bid && bid._id) {
        // If bid exists and is populated
        if (bid.marketId) {
          if (typeof bid.marketId === 'object' && bid.marketId.name) {
            // Market is populated
            marketName = bid.marketId.name;
          } else if (typeof bid.marketId === 'string') {
            // Market is just an ID, try to extract from remarks
            const remarks = transactionObj.remarks || '';
            const marketMatch = remarks.match(/Market:\s*(.+?)(?:\s*-|$)/);
            if (marketMatch) {
              marketName = marketMatch[1].trim();
            }
          }
        }

        if (bid.gameType) {
          gameName = this.getGameName(bid.gameType, gameNameMap);
        }
      } else if (transactionObj.remarks && transactionObj.particulars === TransactionType.GAME_AMOUNT) {
        // Fallback: try to extract from remarks if bid is not populated (for old records)
        const remarks = transactionObj.remarks;
        const marketMatch = remarks.match(/Market:\s*(.+?)(?:\s*-|$)/);
        const gameMatch = remarks.match(/for\s+([a-z_]+)/);
        if (marketMatch) {
          marketName = marketMatch[1].trim();
        }
        if (gameMatch) {
          gameName = this.getGameName(gameMatch[1], gameNameMap);
        }
      }

      return {
        _id: transactionObj._id.toString(),
        date: transactionObj.createdAt || new Date(),
        particulars: transactionObj.particulars,
        debit: transactionObj.debit || 0,
        credit: transactionObj.credit || 0,
        balance: transactionObj.balance || 0,
        remarks: transactionObj.remarks || null,
        marketName,
        gameName,
        bidTable: bid?.bidTable,
        bidId: bid?._id ? bid._id.toString() : null,
        user: transactionObj.userId ? {
          _id: (transactionObj.userId as any)._id?.toString() || transactionObj.userId?.toString(),
          name: (transactionObj.userId as any).name,
          number: (transactionObj.userId as any).number,
        } : null,
        admin: transactionObj.createdBy ? {
          _id: (transactionObj.createdBy as any)._id?.toString() || transactionObj.createdBy?.toString(),
          name: (transactionObj.createdBy as any).name,
        } : null,
      };
    });

    return {
      data,
      currentPage: page,
      totalPages: Math.ceil(count / limit),
      totalItems: count,
      limit,
    };
  }

  // Get user's deposit history (credit transactions)
  async getUserDepositHistory(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: any[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  }> {
    return this.getUserLedgers(userId, {
      page,
      limit,
      particulars: TransactionType.DEPOSIT,
    });
  }

  // Get all deposit history (Admin - all users)
  async getAllDepositHistory(
    page: number = 1,
    limit: number = 10,
    userId?: string,
  ): Promise<{
    data: any[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    return this.getAllLedgers({
      page,
      limit,
      particulars: TransactionType.DEPOSIT,
      userId,
    });
  }

  // Get all ledgers (Admin master - all users)
  async getAllLedgers(
    query: {
      page?: number;
      limit?: number;
      particulars?: TransactionType;
      userId?: string;
    },
  ): Promise<{
    data: any[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const filter: any = {};

    // Filter by user if provided
    if (query.userId) {
      filter.userId = new Types.ObjectId(query.userId);
    }

    // Filter by transaction type
    if (query.particulars && query.particulars !== TransactionType.ALL) {
      filter.particulars = query.particulars;
    }

    const count = await this.balanceLedgerModel.countDocuments(filter);
    const transactions = await this.balanceLedgerModel
      .find(filter)
      .populate('userId', 'name number whatsappNumber')
      .populate('createdBy', 'name email')
      .populate({
        path: 'bidId',
        select: 'gameType marketId bidTable',
        populate: {
          path: 'marketId',
          select: 'name',
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    const gameNameMap = await this.getGameTypeNameMap();

    // Transform data for frontend
    const data = transactions.map((transaction) => {
      const transactionObj = transaction.toObject() as any;
      const bid = transactionObj.bidId;

      // Extract market name and game name from bid
      let marketName = null;
      let gameName = null;

      if (bid && bid._id) {
        // If bid exists and is populated
        if (bid.marketId) {
          if (typeof bid.marketId === 'object' && bid.marketId.name) {
            // Market is populated
            marketName = bid.marketId.name;
          } else if (typeof bid.marketId === 'string') {
            // Market is just an ID, try to extract from remarks
            const remarks = transactionObj.remarks || '';
            const marketMatch = remarks.match(/Market:\s*(.+?)(?:\s*-|$)/);
            if (marketMatch) {
              marketName = marketMatch[1].trim();
            }
          }
        }

        if (bid.gameType) {
          gameName = this.getGameName(bid.gameType, gameNameMap);
        }
      } else if (transactionObj.remarks && transactionObj.particulars === TransactionType.GAME_AMOUNT) {
        // Fallback: try to extract from remarks if bid is not populated (for old records)
        const remarks = transactionObj.remarks;
        const marketMatch = remarks.match(/Market:\s*(.+?)(?:\s*-|$)/);
        const gameMatch = remarks.match(/for\s+([a-z_]+)/);
        if (marketMatch) {
          marketName = marketMatch[1].trim();
        }
        if (gameMatch) {
          gameName = this.getGameName(gameMatch[1], gameNameMap);
        }
      }

      return {
        _id: transactionObj._id.toString(),
        date: transactionObj.createdAt || new Date(),
        particulars: transactionObj.particulars,
        debit: transactionObj.debit,
        credit: transactionObj.credit,
        balance: transactionObj.balance,
        marketName,
        gameName,
        user: transactionObj.userId ? {
          _id: (transactionObj.userId as any)._id?.toString() || transactionObj.userId?.toString(),
          name: (transactionObj.userId as any).name,
          number: (transactionObj.userId as any).number,
        } : null,
        admin: transactionObj.createdBy ? {
          _id: (transactionObj.createdBy as any)._id?.toString() || transactionObj.createdBy?.toString(),
          name: (transactionObj.createdBy as any).name,
        } : null,
      };
    });

    return {
      data,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  // Create withdrawal request
  async createWithdrawalRequest(
    userId: string,
    createWithdrawalRequestDto: CreateWithdrawalRequestDto,
  ): Promise<WithdrawalRequestDocument> {
    const user = await this.userModel.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user has sufficient balance
    const hasBalance = await this.amountService.hasSufficientBalance(userId, createWithdrawalRequestDto.amount);
    if (!hasBalance) {
      throw new BadRequestException('Insufficient balance');
    }

    // Check minimum withdrawal amount
    if (createWithdrawalRequestDto.amount < 100) {
      throw new BadRequestException('Minimum withdrawal amount is ₹100');
    }

    // Check maximum withdrawal amount
    if (createWithdrawalRequestDto.amount > 10000) {
      throw new BadRequestException('Maximum withdrawal amount is ₹10,000 per transaction');
    }

    // Check if user has pending withdrawal requests
    const pendingRequest = await this.withdrawalRequestModel.findOne({
      userId: new Types.ObjectId(userId),
      status: WithdrawalStatus.PENDING,
    });

    if (pendingRequest) {
      throw new BadRequestException('You have a pending withdrawal request. Please wait for it to be processed.');
    }

    // Deduct balance immediately when withdrawal request is created
    const previousBalance = await this.amountService.getBalance(userId);
    const newBalance = await this.amountService.deductBalance(userId, createWithdrawalRequestDto.amount);

    // Create withdrawal request
    const withdrawalRequest = new this.withdrawalRequestModel({
      userId: new Types.ObjectId(userId),
      amount: createWithdrawalRequestDto.amount,
      method: createWithdrawalRequestDto.method,
      status: WithdrawalStatus.PENDING,
    });
    await withdrawalRequest.save();

    // Create ledger entry for withdrawal deduction
    const ledgerEntry = new this.balanceLedgerModel({
      userId: user._id,
      particulars: TransactionType.WITHDRAWAL,
      debit: createWithdrawalRequestDto.amount,
      credit: 0,
      balance: newBalance,
      createdBy: null, // User-initiated transaction
      remarks: `Withdrawal request created - ${createWithdrawalRequestDto.method}`,
    });
    await ledgerEntry.save();

    // Link ledger entry to withdrawal request
    withdrawalRequest.ledgerId = ledgerEntry._id;
    await withdrawalRequest.save();

    return withdrawalRequest;
  }

  // Get user's withdrawal requests
  async getUserWithdrawalRequests(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: any[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  }> {
    const skip = (page - 1) * limit;

    const [withdrawalRequests, total] = await Promise.all([
      this.withdrawalRequestModel
        .find({ userId: new Types.ObjectId(userId) })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('processedBy', 'name email')
        .exec(),
      this.withdrawalRequestModel.countDocuments({ userId: new Types.ObjectId(userId) }),
    ]);

    return {
      data: withdrawalRequests,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      limit,
    };
  }

  // Get user's withdrawal history with all details (Fund Withdraw History)
  async getUserWithdrawalHistory(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: any[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  }> {
    const skip = (page - 1) * limit;

    // Use aggregation to populate user, bank details, and UPI details
    const withdrawalRequests = await this.withdrawalRequestModel.aggregate([
      { $match: { userId: new Types.ObjectId(userId) } },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'bank_details',
          localField: 'userId',
          foreignField: 'userId',
          as: 'bankDetails',
        },
      },
      { $unwind: { path: '$bankDetails', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'upi_details',
          localField: 'userId',
          foreignField: 'userId',
          as: 'upiDetails',
        },
      },
      { $unwind: { path: '$upiDetails', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'admins',
          localField: 'processedBy',
          foreignField: '_id',
          as: 'processedBy',
        },
      },
      { $unwind: { path: '$processedBy', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          userId: {
            _id: '$user._id',
            name: '$user.name',
            number: '$user.number',
            whatsappNumber: '$user.whatsappNumber',
          },
          amount: 1,
          method: 1,
          status: 1,
          processedBy: {
            _id: '$processedBy._id',
            name: '$processedBy.name',
            email: '$processedBy.email',
          },
          processedAt: 1,
          remarks: 1,
          ledgerId: 1,
          createdAt: 1,
          updatedAt: 1,
          bankDetails: {
            _id: '$bankDetails._id',
            bankName: '$bankDetails.bankName',
            accountHolderName: '$bankDetails.accountHolderName',
            accountNumber: '$bankDetails.accountNumber',
            ifscCode: '$bankDetails.ifscCode',
          },
          upiDetails: {
            _id: '$upiDetails._id',
            upiName: '$upiDetails.upiName',
            upiId: '$upiDetails.upiId',
            paymentMethod: '$upiDetails.paymentMethod',
          },
        },
      },
    ]);

    const total = await this.withdrawalRequestModel.countDocuments({ userId: new Types.ObjectId(userId) });

    return {
      data: withdrawalRequests,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      limit,
    };
  }

  // Get all withdrawal requests (Admin)
  async getAllWithdrawalRequests(
    page: number = 1,
    limit: number = 10,
    status?: WithdrawalStatus,
    userId?: string,
  ): Promise<{
    data: any[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  }> {
    const skip = (page - 1) * limit;

    const matchStage: any = {};
    if (status) {
      matchStage.status = status;
    }
    if (userId) {
      matchStage.userId = new Types.ObjectId(userId);
    }

    // Use aggregation to populate user, bank details, and UPI details
    const withdrawalRequests = await this.withdrawalRequestModel.aggregate([
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'bank_details',
          localField: 'userId',
          foreignField: 'userId',
          as: 'bankDetails',
        },
      },
      { $unwind: { path: '$bankDetails', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'upi_details',
          localField: 'userId',
          foreignField: 'userId',
          as: 'upiDetails',
        },
      },
      { $unwind: { path: '$upiDetails', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'admins',
          localField: 'processedBy',
          foreignField: '_id',
          as: 'processedBy',
        },
      },
      { $unwind: { path: '$processedBy', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          userId: {
            _id: '$user._id',
            name: '$user.name',
            number: '$user.number',
            whatsappNumber: '$user.whatsappNumber',
          },
          amount: 1,
          method: 1,
          status: 1,
          processedBy: {
            _id: '$processedBy._id',
            name: '$processedBy.name',
            email: '$processedBy.email',
          },
          remarks: 1,
          ledgerId: 1,
          createdAt: 1,
          updatedAt: 1,
          bankDetails: {
            _id: '$bankDetails._id',
            bankName: '$bankDetails.bankName',
            accountHolderName: '$bankDetails.accountHolderName',
            accountNumber: '$bankDetails.accountNumber',
            ifscCode: '$bankDetails.ifscCode',
          },
          upiDetails: {
            _id: '$upiDetails._id',
            upiName: '$upiDetails.upiName',
            upiId: '$upiDetails.upiId',
            paymentMethod: '$upiDetails.paymentMethod',
          },
        },
      },
    ]);

    const total = await this.withdrawalRequestModel.countDocuments(matchStage);

    return {
      data: withdrawalRequests,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      limit,
    };
  }

  // Approve withdrawal request
  async approveWithdrawalRequest(
    withdrawalRequestId: string,
    adminId: string,
    remarks?: string,
  ): Promise<{ message: string; withdrawalRequest: any }> {
    const withdrawalRequest = await this.withdrawalRequestModel
      .findById(withdrawalRequestId)
      .populate('userId');

    if (!withdrawalRequest) {
      throw new NotFoundException('Withdrawal request not found');
    }

    if (withdrawalRequest.status !== WithdrawalStatus.PENDING) {
      throw new BadRequestException('Withdrawal request is not pending');
    }

    const user = await this.userModel.findById(withdrawalRequest.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Balance is already deducted when withdrawal request was created
    // So we just need to update the status and remarks
    // Update the existing ledger entry if it exists
    if (withdrawalRequest.ledgerId) {
      const ledgerEntry = await this.balanceLedgerModel.findById(withdrawalRequest.ledgerId);
      if (ledgerEntry) {
        ledgerEntry.remarks = remarks || 'Withdrawal approved';
        ledgerEntry.createdBy = new Types.ObjectId(adminId);
        await ledgerEntry.save();
      }
    }

    // Update withdrawal request
    withdrawalRequest.status = WithdrawalStatus.APPROVED;
    withdrawalRequest.processedBy = new Types.ObjectId(adminId);
    withdrawalRequest.processedAt = new Date();
    if (remarks) {
      withdrawalRequest.remarks = remarks;
    }
    await withdrawalRequest.save();

    // Send notification to user
    try {
      const notificationBody = `withdrawal request of rs ${withdrawalRequest.amount} successful`;
      await this.notificationService.sendPushNotification(
        user._id.toString(),
        'Withdrawal Approved',
        notificationBody,
        {
          type: 'WITHDRWAL',
          withdrawalId: withdrawalRequest._id.toString(),
          amount: withdrawalRequest.amount.toString(),
        }
      );
    } catch (error) {
      console.error('Failed to send withdrawal approval notification:', error);
      // Don't throw, continue with normal flow
    }

    return {
      message: 'Withdrawal request approved successfully',
      withdrawalRequest: withdrawalRequest.toObject(),
    };
  }

  // Reject withdrawal request
  async rejectWithdrawalRequest(
    withdrawalRequestId: string,
    adminId: string,
    remarks?: string,
  ): Promise<{ message: string; withdrawalRequest: any }> {
    const withdrawalRequest = await this.withdrawalRequestModel.findById(withdrawalRequestId);

    if (!withdrawalRequest) {
      throw new NotFoundException('Withdrawal request not found');
    }

    if (withdrawalRequest.status !== WithdrawalStatus.PENDING) {
      throw new BadRequestException('Withdrawal request is not pending');
    }

    // Get user to add balance back
    const user = await this.userModel.findById(withdrawalRequest.userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Add balance back when withdrawal is rejected
    const userIdStr = withdrawalRequest.userId.toString();
    const previousBalance = await this.amountService.getBalance(userIdStr);
    const newBalance = await this.amountService.addBalance(userIdStr, withdrawalRequest.amount);

    // Create ledger entry for refund
    const ledgerEntry = new this.balanceLedgerModel({
      userId: user._id,
      particulars: TransactionType.DEPOSIT,
      debit: 0,
      credit: withdrawalRequest.amount,
      balance: newBalance,
      createdBy: new Types.ObjectId(adminId),
      remarks: remarks || 'Withdrawal request rejected - Amount refunded',
    });
    await ledgerEntry.save();

    // Update withdrawal request
    withdrawalRequest.status = WithdrawalStatus.REJECTED;
    withdrawalRequest.processedBy = new Types.ObjectId(adminId);
    withdrawalRequest.processedAt = new Date();
    if (remarks) {
      withdrawalRequest.remarks = remarks;
    } else {
      withdrawalRequest.remarks = 'Withdrawal request rejected';
    }
    await withdrawalRequest.save();

    // Send notification to user
    try {
      const notificationBody = 'withdrawal request rejected please contact admin';
      await this.notificationService.sendPushNotification(
        user._id.toString(),
        'Withdrawal Rejected',
        notificationBody,
        {
          type: 'WITHDRWAL',
          withdrawalId: withdrawalRequest._id.toString(),
          amount: withdrawalRequest.amount.toString(),
          status: 'rejected',
        }
      );
    } catch (error) {
      console.error('Failed to send withdrawal rejection notification:', error);
      // Don't throw, continue with normal flow
    }

    return {
      message: 'Withdrawal request rejected successfully',
      withdrawalRequest: withdrawalRequest.toObject(),
    };
  }
}

