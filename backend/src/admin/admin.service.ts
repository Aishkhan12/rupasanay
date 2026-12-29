import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model, Types } from 'mongoose';
import { Bid, BidDocument } from '../bids/bid.schema';
import { Market, MarketDocument } from '../markets/market.schema';
import { Amount, AmountDocument } from '../users/amount.schema';
import { BalanceLedger, BalanceLedgerDocument, TransactionType } from '../users/balance-ledger.schema';
import { User, UserDocument } from '../users/user.schema';
import { WithdrawalRequest, WithdrawalRequestDocument, WithdrawalStatus } from '../users/withdrawal-request.schema';
import { Admin, AdminDocument } from './admin.schema';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateAdminDto } from './dto/create-admin.dto';
import { LoginAdminDto } from './dto/login-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
    @InjectModel(Market.name) private marketModel: Model<MarketDocument>,
    @InjectModel(Bid.name) private bidModel: Model<BidDocument>,
    @InjectModel(BalanceLedger.name) private balanceLedgerModel: Model<BalanceLedgerDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Amount.name) private amountModel: Model<AmountDocument>,
    @InjectModel(WithdrawalRequest.name) private withdrawalRequestModel: Model<WithdrawalRequestDocument>,
    private jwtService: JwtService,
  ) { }

  private assertSuperAdmin(actor: AdminDocument): void {
    if (actor.isSuperAdmin !== true) {
      throw new ForbiddenException('Only a super admin can do this');
    }
  }

  async create(createAdminDto: CreateAdminDto, actor: AdminDocument): Promise<AdminDocument> {
    if (createAdminDto.isSuperAdmin) {
      this.assertSuperAdmin(actor);
    }

    // Check if admin with email already exists
    const existingAdmin = await this.adminModel.findOne({ email: createAdminDto.email });
    if (existingAdmin) {
      throw new ConflictException('Admin with this email already exists');
    }

    // Check if mobile exists (if provided)
    if (createAdminDto.mobile) {
      const existingMobile = await this.adminModel.findOne({ mobile: createAdminDto.mobile });
      if (existingMobile) {
        throw new ConflictException('Admin with this mobile number already exists');
      }
    }

    const admin = new this.adminModel({
      ...createAdminDto,
      status: createAdminDto.status !== undefined ? createAdminDto.status : true,
      createdBy: actor._id,
    });
    return admin.save();
  }

  async login(loginAdminDto: LoginAdminDto): Promise<{ admin: any; message: string; access_token: string }> {
    const admin = await this.adminModel.findOne({ email: loginAdminDto.email }).populate('roleId');
    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if admin is active
    if (!admin.status) {
      throw new UnauthorizedException('Your account has been deactivated. Please contact administrator.');
    }

    const isPasswordValid = await bcrypt.compare(loginAdminDto.password, admin.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Remove password from response
    const { password, ...adminWithoutPassword } = admin.toObject();

    // Generate JWT token
    const payload = {
      email: admin.email,
      sub: admin._id.toString(),
      role: 'admin',
      type: 'admin',
      roleId: admin.roleId ? admin.roleId.toString() : null,
      isSuperAdmin: admin.isSuperAdmin,
    };
    const access_token = this.jwtService.sign(payload);

    return {
      admin: adminWithoutPassword,
      message: 'Login successful',
      access_token,
    };
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: AdminDocument[]; pagination: any }> {
    const skip = (page - 1) * limit;
    const [admins, total] = await Promise.all([
      this.adminModel
        .find({ isSuperAdmin: false }) // Exclude super admins from the list
        .select('-password')
        .populate('roleId', '_id roleName')
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.adminModel.countDocuments({ isSuperAdmin: false }),
    ]);

    return {
      data: admins,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<AdminDocument> {
    const admin = await this.adminModel
      .findById(id)
      .select('-password')
      .populate('roleId', '_id roleName')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }
    return admin;
  }

  async update(
    id: string,
    updateAdminDto: UpdateAdminDto,
    actor: AdminDocument,
  ): Promise<AdminDocument> {
    const admin = await this.adminModel.findById(id);
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    // Staff cannot edit a super admin or turn anyone into one
    if (admin.isSuperAdmin || updateAdminDto.isSuperAdmin) {
      this.assertSuperAdmin(actor);
    }

    // Check if email is being updated and already exists
    if (updateAdminDto.email && updateAdminDto.email !== admin.email) {
      const existingAdmin = await this.adminModel.findOne({ email: updateAdminDto.email });
      if (existingAdmin) {
        throw new ConflictException('Admin with this email already exists');
      }
    }

    // Check if mobile is being updated and already exists
    if (updateAdminDto.mobile && updateAdminDto.mobile !== admin.mobile) {
      const existingMobile = await this.adminModel.findOne({ mobile: updateAdminDto.mobile });
      if (existingMobile) {
        throw new ConflictException('Admin with this mobile number already exists');
      }
    }

    // Update fields (a new password is hashed by the pre-save hook)
    Object.assign(admin, updateAdminDto);
    admin.updatedBy = actor._id as any;

    return admin.save();
  }

  async updateStatus(id: string, updateStatusDto: UpdateStatusDto, updatedBy?: string): Promise<AdminDocument> {
    const admin = await this.adminModel.findById(id);
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    // Prevent deactivating super admin
    if (admin.isSuperAdmin && !updateStatusDto.status) {
      throw new BadRequestException('Cannot deactivate super admin');
    }

    admin.status = updateStatusDto.status;
    if (updatedBy) {
      admin.updatedBy = updatedBy as any;
    }

    return admin.save();
  }

  async remove(id: string): Promise<void> {
    const admin = await this.adminModel.findById(id);
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    // Prevent deleting super admin
    if (admin.isSuperAdmin) {
      throw new BadRequestException('Cannot delete super admin');
    }

    await this.adminModel.findByIdAndDelete(id);
  }

  async findByEmail(email: string): Promise<AdminDocument | null> {
    return this.adminModel.findOne({ email }).select('-password');
  }

  async findById(id: string): Promise<AdminDocument | null> {
    return this.adminModel.findById(id).select('-password');
  }

  async changePassword(changePasswordDto: ChangePasswordDto, actor: AdminDocument): Promise<{ message: string }> {
    // Find admin by adminId from admins table (_id)
    if (!Types.ObjectId.isValid(changePasswordDto.adminId)) {
      throw new BadRequestException('Invalid admin ID format');
    }

    const admin = await this.adminModel.findById(changePasswordDto.adminId);

    if (!admin) {
      throw new NotFoundException('Admin not found');
    }

    if (admin.isSuperAdmin) {
      this.assertSuperAdmin(actor);
    }

    // Check if admin is active
    if (!admin.status) {
      throw new UnauthorizedException('Your account has been deactivated. Please contact administrator.');
    }

    // Validate that new password and confirm password match
    if (changePasswordDto.newPassword !== changePasswordDto.cpassword) {
      throw new BadRequestException('New password and confirm password do not match');
    }

    // Update password (will be hashed by the pre-save hook)
    admin.password = changePasswordDto.newPassword;
    await admin.save();

    return {
      message: 'Password changed successfully',
    };
  }

  async getDashboardStats(): Promise<any> {
    // Get today's date range (start and end of today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayEnd = new Date(today);
    todayEnd.setHours(23, 59, 59, 999);

    // Total Markets
    const totalMarkets = await this.marketModel.countDocuments();

    // Total Users and Today New Users
    const totalUsers = await this.userModel.countDocuments();
    const todayNewUsers = await this.userModel.countDocuments({
      createdAt: { $gte: today, $lte: todayEnd },
    });

    // Total Bid Amount and Today Bid Amount
    const totalBidAmountResult = await this.bidModel.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$totalPoints' },
        },
      },
    ]);
    const totalBidAmount = totalBidAmountResult[0]?.total || 0;

    const todayBidAmountResult = await this.bidModel.aggregate([
      {
        $match: {
          createdAt: { $gte: today, $lte: todayEnd },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalPoints' },
        },
      },
    ]);
    const todayBidAmount = todayBidAmountResult[0]?.total || 0;

    // Total Win Amount and Today Win Amount
    const totalWinAmountResult = await this.bidModel.aggregate([
      {
        $match: {
          status: 'won',
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$winAmount' },
        },
      },
    ]);
    const totalWinAmount = totalWinAmountResult[0]?.total || 0;

    const todayWinAmountResult = await this.bidModel.aggregate([
      {
        $match: {
          status: 'won',
          createdAt: { $gte: today, $lte: todayEnd },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$winAmount' },
        },
      },
    ]);
    const todayWinAmount = todayWinAmountResult[0]?.total || 0;

    // Total Deposit and Today Deposit
    const totalDepositResult = await this.balanceLedgerModel.aggregate([
      {
        $match: {
          particulars: TransactionType.DEPOSIT,
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$credit' },
        },
      },
    ]);
    const totalDeposit = totalDepositResult[0]?.total || 0;

    const todayDepositResult = await this.balanceLedgerModel.aggregate([
      {
        $match: {
          particulars: TransactionType.DEPOSIT,
          createdAt: { $gte: today, $lte: todayEnd },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$credit' },
        },
      },
    ]);
    const todayDeposit = todayDepositResult[0]?.total || 0;

    // Total Withdraw and Today Withdraw.
    // Counted off the withdrawal requests themselves, not the balance ledger:
    // raising a request debits the user's wallet straight away, but the money
    // only leaves the business once an admin approves it (a rejected request is
    // refunded). So only approved requests count, dated by the day they were
    // approved rather than the day they were raised.
    const totalWithdrawResult = await this.withdrawalRequestModel.aggregate([
      {
        $match: {
          status: WithdrawalStatus.APPROVED,
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);
    const totalWithdraw = totalWithdrawResult[0]?.total || 0;

    const todayWithdrawResult = await this.withdrawalRequestModel.aggregate([
      {
        $match: {
          status: WithdrawalStatus.APPROVED,
          processedAt: { $gte: today, $lte: todayEnd },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);
    const todayWithdraw = todayWithdrawResult[0]?.total || 0;

    // Today Wallet Balance (sum of all user current wallet balances)
    const walletBalanceResult = await this.amountModel.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$balance' },
        },
      },
    ]);
    const todayWalletBalance = walletBalanceResult[0]?.total || 0;

    return {
      totalMarkets,
      totalUsers,
      todayNewUsers,
      totalBidAmount,
      todayBidAmount,
      totalWinAmount,
      todayWinAmount,
      totalDeposit,
      todayDeposit,
      totalWithdraw,
      todayWithdraw,
      todayWalletBalance,
    };
  }
}

