import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, Post, Put, Query, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminDocument } from '../admin/admin.schema';
import { BidStatus, GameType } from '../bids/bid.schema';
import { BidService } from '../bids/bid.service';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { TransactionType } from './balance-ledger.schema';
import { AddDeductBalanceDto } from './dto/add-deduct-balance.dto';
import { AdminChangePasswordDto } from './dto/admin-change-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateBankDetailsDto } from './dto/create-bank-details.dto';
import { CreateUpiDetailsDto } from './dto/create-upi-details.dto';
import { CreateWithdrawalRequestDto } from './dto/create-withdrawal-request.dto';
import { ForgetPasswordDto } from './dto/forget-password.dto';
import { LoginPasswordDto } from './dto/login-password.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { RequestOtpDto } from './dto/request-otp.dto';
import { TransactionsQueryDto } from './dto/transactions-query.dto';
import { UpdateBankDetailsDto } from './dto/update-bank-details.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { UpdateUpiDetailsDto } from './dto/update-upi-details.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { UserDocument } from './user.schema';
import { UserService } from './user.service';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
@ApiBearerAuth()
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly bidService: BidService,
  ) { }

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  @ApiResponse({ status: 409, description: 'User already exists' })
  async register(@Body() registerUserDto: RegisterUserDto) {
    const user = await this.userService.register(registerUserDto);
    // Remove password from response
    const { password, ...userWithoutPassword } = user.toObject();
    // Get balance from Firebase (will be 0 for new users)
    const balance = await this.userService.getUserBalance(user._id.toString());
    return {
      message: 'User registered successfully',
      user: {
        ...userWithoutPassword,
        balance,
      },
    };
  }

  @Post('login/password')
  @Public()
  @ApiOperation({ summary: 'Login with password' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    schema: {
      type: 'object',
      properties: {
        user: { type: 'object' },
        message: { type: 'string', example: 'Login successful' },
        access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async loginWithPassword(@Body() loginPasswordDto: LoginPasswordDto) {
    return this.userService.loginWithPassword(loginPasswordDto);
  }

  @Post('login/otp/request')
  @Public()
  @ApiOperation({ summary: 'Request OTP for login' })
  @ApiResponse({ status: 200, description: 'OTP sent successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async requestOtp(@Body() requestOtpDto: RequestOtpDto) {
    return this.userService.requestOtp(requestOtpDto);
  }

  @Post('login/otp/verify')
  @Public()
  @ApiOperation({ summary: 'Verify OTP and login' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    schema: {
      type: 'object',
      properties: {
        user: { type: 'object' },
        message: { type: 'string', example: 'Login successful' },
        access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired OTP' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async verifyOtpLogin(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.userService.verifyOtpLogin(verifyOtpDto);
  }

  @Post('forget-password/otp/request')
  @Public()
  @ApiOperation({ summary: 'Request OTP for password reset' })
  @ApiResponse({ status: 200, description: 'OTP sent successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async requestForgetPasswordOtp(@Body() requestOtpDto: RequestOtpDto) {
    return this.userService.requestForgetPasswordOtp(requestOtpDto);
  }

  @Post('forget-password/otp/verify')
  @Public()
  @ApiOperation({ summary: 'Verify OTP for password reset' })
  @ApiResponse({ status: 200, description: 'OTP verified successfully. You can now reset your password.' })
  @ApiResponse({ status: 401, description: 'Invalid or expired OTP' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async verifyOtpForPasswordReset(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.userService.verifyOtpForPasswordReset(verifyOtpDto);
  }

  @Post('forget-password')
  @Public()
  @ApiOperation({ summary: 'Reset password' })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 400, description: 'Password and confirm password do not match' })
  @ApiResponse({ status: 401, description: 'OTP verification required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async forgetPassword(@Body() forgetPasswordDto: ForgetPasswordDto) {
    return this.userService.forgetPassword(forgetPasswordDto);
  }

  @Get('profile')
  @Roles('user')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Current user profile' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getProfile(@GetUser() user: UserDocument) {
    const balance = await this.userService.getUserBalance(user._id.toString());
    // User from @GetUser() is already a plain object (converted in JWT strategy)
    const userObj = typeof user.toObject === 'function' ? user.toObject() : user;
    return {
      message: 'Profile retrieved successfully',
      user: {
        ...userObj,
        balance,
      },
    };
  }

  @Put('profile')
  @Roles('user')
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async updateProfile(@GetUser() user: UserDocument, @Body() updateProfileDto: UpdateProfileDto) {
    const updatedUser = await this.userService.updateProfile(user._id.toString(), updateProfileDto);
    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser.toObject();
    return {
      message: 'Profile updated successfully',
      user: userWithoutPassword,
    };
  }

  @Post('change-password')
  @Roles('user')
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 400, description: 'New password and confirm password do not match, or new password is same as old password' })
  @ApiResponse({ status: 401, description: 'Invalid old password' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async changePassword(@Body() changePasswordDto: ChangePasswordDto) {
    return this.userService.changePassword(changePasswordDto);
  }

  @Put(':id/status')
  @Roles('admin')
  @RequirePermission('Users', 'edit')
  @ApiOperation({ summary: 'Update user status (Admin only)' })
  @ApiResponse({ status: 200, description: 'User status updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    const updatedUser = await this.userService.updateStatus(id, updateStatusDto);
    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser.toObject();
    return {
      message: 'User status updated successfully',
      user: userWithoutPassword,
    };
  }

  @Put(':id/password')
  @Roles('admin')
  @RequirePermission('Users', 'edit')
  @ApiOperation({ summary: 'Change user password by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'User password changed successfully' })
  @ApiResponse({ status: 400, description: 'Password and confirm password do not match' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async changePasswordById(
    @Param('id') id: string,
    @Body() adminChangePasswordDto: AdminChangePasswordDto,
  ) {
    return this.userService.changePasswordById(id, adminChangePasswordDto);
  }

  @Get(':id/reveal-password')
  @Roles('admin')
  @RequirePermission('Users', 'view')
  @ApiOperation({ summary: 'Reveal a user\'s current password (Admin only)' })
  @ApiResponse({ status: 200, description: 'Password retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found or password not available' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async revealPassword(@Param('id') id: string) {
    const result = await this.userService.revealPassword(id);
    return {
      message: 'Password retrieved successfully',
      password: result.password,
    };
  }

  @Put(':id/balance')
  @Roles('admin')
  @RequirePermission('Users', 'edit')
  @ApiOperation({ summary: 'Add or deduct balance for a user (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Balance updated successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Balance added successfully' },
        user: { type: 'object' },
        previousBalance: { type: 'number', example: 1000 },
        newBalance: { type: 'number', example: 2000 },
        amount: { type: 'number', example: 1000 },
        action: { type: 'string', example: 'add' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Insufficient balance or invalid amount' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async addDeductBalance(
    @Param('id') id: string,
    @Body() addDeductBalanceDto: AddDeductBalanceDto,
    @GetUser() admin: AdminDocument,
  ) {
    return this.userService.addDeductBalance(id, addDeductBalanceDto, admin._id.toString());
  }

  // Bank Details Endpoints
  @Post('bank-details')
  @Roles('user')
  @ApiOperation({ summary: 'Create or update bank details for current user' })
  @ApiResponse({ status: 201, description: 'Bank details created/updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async createBankDetails(
    @GetUser() user: UserDocument,
    @Body() createBankDetailsDto: CreateBankDetailsDto,
  ) {
    const bankDetails = await this.userService.createBankDetails(user._id.toString(), createBankDetailsDto);
    return {
      message: 'Bank details saved successfully',
      data: bankDetails,
    };
  }

  @Get('bank-details')
  @Roles('user')
  @ApiOperation({ summary: 'Get bank details for current user' })
  @ApiResponse({ status: 200, description: 'Bank details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Bank details not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getBankDetails(@GetUser() user: UserDocument) {
    const bankDetails = await this.userService.getBankDetails(user._id.toString());
    if (!bankDetails) {
      return {
        message: 'Bank details not found',
        data: null,
      };
    }
    return {
      message: 'Bank details retrieved successfully',
      data: bankDetails,
    };
  }

  @Put('bank-details')
  @Roles('user')
  @ApiOperation({ summary: 'Update bank details for current user' })
  @ApiResponse({ status: 200, description: 'Bank details updated successfully' })
  @ApiResponse({ status: 404, description: 'Bank details not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async updateBankDetails(
    @GetUser() user: UserDocument,
    @Body() updateBankDetailsDto: UpdateBankDetailsDto,
  ) {
    const bankDetails = await this.userService.updateBankDetails(user._id.toString(), updateBankDetailsDto);
    return {
      message: 'Bank details updated successfully',
      data: bankDetails,
    };
  }

  @Delete('bank-details')
  @Roles('user')
  @ApiOperation({ summary: 'Delete bank details for current user' })
  @ApiResponse({ status: 200, description: 'Bank details deleted successfully' })
  @ApiResponse({ status: 404, description: 'Bank details not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async deleteBankDetails(@GetUser() user: UserDocument) {
    return this.userService.deleteBankDetails(user._id.toString());
  }

  // UPI Details Endpoints
  @Post('upi-details')
  @Roles('user')
  @ApiOperation({ summary: 'Create or update UPI details for current user' })
  @ApiResponse({ status: 201, description: 'UPI details created/updated successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async createUpiDetails(
    @GetUser() user: UserDocument,
    @Body() createUpiDetailsDto: CreateUpiDetailsDto,
  ) {
    const upiDetails = await this.userService.createUpiDetails(user._id.toString(), createUpiDetailsDto);
    return {
      message: 'UPI details saved successfully',
      data: upiDetails,
    };
  }

  @Get('upi-details')
  @Roles('user')
  @ApiOperation({ summary: 'Get UPI details for current user' })
  @ApiResponse({ status: 200, description: 'UPI details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'UPI details not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getUpiDetails(@GetUser() user: UserDocument) {
    const upiDetails = await this.userService.getUpiDetails(user._id.toString());
    if (!upiDetails) {
      return {
        message: 'UPI details not found',
        data: null,
      };
    }
    return {
      message: 'UPI details retrieved successfully',
      data: upiDetails,
    };
  }

  @Put('upi-details')
  @Roles('user')
  @ApiOperation({ summary: 'Update UPI details for current user' })
  @ApiResponse({ status: 200, description: 'UPI details updated successfully' })
  @ApiResponse({ status: 404, description: 'UPI details not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async updateUpiDetails(
    @GetUser() user: UserDocument,
    @Body() updateUpiDetailsDto: UpdateUpiDetailsDto,
  ) {
    const upiDetails = await this.userService.updateUpiDetails(user._id.toString(), updateUpiDetailsDto);
    return {
      message: 'UPI details updated successfully',
      data: upiDetails,
    };
  }

  @Delete('upi-details')
  @Roles('user')
  @ApiOperation({ summary: 'Delete UPI details for current user' })
  @ApiResponse({ status: 200, description: 'UPI details deleted successfully' })
  @ApiResponse({ status: 404, description: 'UPI details not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async deleteUpiDetails(@GetUser() user: UserDocument) {
    return this.userService.deleteUpiDetails(user._id.toString());
  }

  // Admin endpoints
  @Get('admin')
  @Roles('admin')
  @RequirePermission('Users', 'view')
  @ApiOperation({ summary: 'Get all users with pagination (Admin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by name or phone number' })
  @ApiQuery({ name: 'status', required: false, type: String, description: 'Filter by status (active, inactive)' })
  @ApiQuery({ name: 'dateFilter', required: false, type: String, description: 'Filter by registration date: today, yesterday, week, month' })
  @ApiResponse({ status: 200, description: 'Users retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('dateFilter') dateFilter?: string,
  ) {
    const result = await this.userService.findAll(page, limit, search, status, undefined, dateFilter);
    return {
      message: 'Users retrieved successfully',
      data: result.data,
      pagination: {
        page: result.currentPage,
        limit: result.limit,
        total: result.totalItems,
        totalPages: result.totalPages,
      },
    };
  }

  @Get('admin/active-game-play')
  @Roles('admin')
  @RequirePermission('Users', 'view')
  @ApiOperation({
    summary: 'Get users who played a game (placed a bid) in the app during the last 24 hours',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by name or phone number' })
  @ApiResponse({ status: 200, description: 'Active game play users retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async findActiveGamePlayUsers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    const result = await this.userService.findActiveGamePlayUsers(page, limit, search);

    return {
      message: 'Active game play users retrieved successfully',
      data: result.data,
      activeSince: result.activeSince,
      pagination: {
        page: result.currentPage,
        limit: result.limit,
        total: result.totalItems,
        totalPages: result.totalPages,
      },
    };
  }

  // Admin endpoints for bank details
  @Get(':id/bank-details')
  @Roles('admin')
  @RequirePermission('Users', 'view')
  @ApiOperation({ summary: 'Get bank details by user ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Bank details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User or bank details not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getBankDetailsByUserId(@Param('id') id: string) {
    const bankDetails = await this.userService.getBankDetailsById(id, true);
    if (!bankDetails) {
      return {
        message: 'Bank details not found for this user',
        data: null,
      };
    }
    return {
      message: 'Bank details retrieved successfully',
      data: bankDetails,
    };
  }

  // Admin endpoints for UPI details
  @Get(':id/upi-details')
  @Roles('admin')
  @RequirePermission('Users', 'view')
  @ApiOperation({ summary: 'Get UPI details by user ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'UPI details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User or UPI details not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getUpiDetailsByUserId(@Param('id') id: string) {
    const upiDetails = await this.userService.getUpiDetailsById(id, true);
    if (!upiDetails) {
      return {
        message: 'UPI details not found for this user',
        data: null,
      };
    }
    return {
      message: 'UPI details retrieved successfully',
      data: upiDetails,
    };
  }

  // Get ledgers for a specific user
  @Get(':id/ledgers')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Get ledgers for a specific user (Admin can view any user, User can view own ledgers)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'particulars', required: false, enum: Object.values(TransactionType), description: 'Filter by transaction type' })
  @ApiResponse({ status: 200, description: 'Ledgers retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User can only view own ledgers' })
  async getUserLedgers(
    @Param('id') id: string,
    @Query() query: TransactionsQueryDto,
    @GetUser() currentUser: any,
  ) {
    // Check if user is trying to access their own ledgers or is an admin
    const userRole = currentUser.role || (currentUser.number ? 'user' : 'admin');
    const isAdmin = userRole === 'admin' || currentUser.isSuperAdmin === true;
    const isOwnAccount = userRole === 'user' && currentUser._id?.toString() === id;

    if (!isAdmin && !isOwnAccount) {
      throw new UnauthorizedException('You can only view your own ledgers');
    }

    const result = await this.userService.getUserLedgers(id, query);
    return {
      message: 'Ledgers retrieved successfully',
      data: result.data,
      pagination: {
        page: result.currentPage,
        limit: result.limit,
        total: result.totalItems,
        totalPages: result.totalPages,
      },
    };
  }

  // Get bids for a specific user
  @Get(':id/bids')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Get bid history for a specific user (Admin can view any user, User can view own bids)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by market ID' })
  @ApiQuery({
    name: 'gameType',
    required: false,
    enum: GameType,
    description: 'Filter by game type (single_digit, single_pana, double_pana, triple_pana, sp_motor, dp_motor, half_sangam, full_sangam, group_jodi, group_pana, jodi_digit)',
  })
  @ApiQuery({ name: 'status', required: false, enum: BidStatus, description: 'Filter by status (pending, won, lost, cancelled)' })
  @ApiResponse({ status: 200, description: 'Bids retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User can only view own bids' })
  async getUserBids(
    @Param('id') id: string,
    @GetUser() currentUser: any,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('marketId') marketId?: string,
    @Query('gameType') gameType?: string,
    @Query('status') status?: string,
  ) {
    // Check if user is trying to access their own bids or is an admin
    const userRole = currentUser.role || (currentUser.number ? 'user' : 'admin');
    const isAdmin = userRole === 'admin' || currentUser.isSuperAdmin === true;
    const isOwnAccount = userRole === 'user' && currentUser._id?.toString() === id;

    if (!isAdmin && !isOwnAccount) {
      throw new UnauthorizedException('You can only view your own bids');
    }

    const result = await this.bidService.findAllByUser(
      id,
      page,
      limit,
      marketId,
      gameType,
      status,
    );
    return {
      message: 'Bids retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Delete(':id')
  @Roles('admin')
  @RequirePermission('Users', 'delete')
  @ApiOperation({ summary: 'Soft delete user (Admin only)' })
  @ApiResponse({ status: 200, description: 'User soft deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async softDelete(@Param('id') id: string) {
    return this.userService.softDelete(id);
  }

  // Withdrawal Request Endpoints
  @Post('withdraw')
  @Roles('user')
  @ApiOperation({ summary: 'Create withdrawal request' })
  @ApiResponse({ status: 201, description: 'Withdrawal request created successfully' })
  @ApiResponse({ status: 400, description: 'Insufficient balance or invalid amount' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async createWithdrawalRequest(
    @GetUser() user: UserDocument,
    @Body() createWithdrawalRequestDto: CreateWithdrawalRequestDto,
  ) {
    const withdrawalRequest = await this.userService.createWithdrawalRequest(
      user._id.toString(),
      createWithdrawalRequestDto,
    );
    return {
      message: 'Withdrawal request created successfully',
      data: withdrawalRequest,
    };
  }

  @Get('withdraw')
  @Roles('user')
  @ApiOperation({ summary: 'Get user withdrawal requests' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Withdrawal requests retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getUserWithdrawalRequests(
    @GetUser() user: UserDocument,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.userService.getUserWithdrawalRequests(
      user._id.toString(),
      page,
      limit,
    );
    return {
      message: 'Withdrawal requests retrieved successfully',
      data: result.data,
      pagination: {
        page: result.currentPage,
        limit: result.limit,
        total: result.totalItems,
        totalPages: result.totalPages,
      },
    };
  }

  @Get('withdraw/history')
  @Roles('user')
  @ApiOperation({ summary: 'Get user withdrawal history with all details' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Withdrawal history retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getUserWithdrawalHistory(
    @GetUser() user: UserDocument,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.userService.getUserWithdrawalHistory(
      user._id.toString(),
      page,
      limit,
    );
    return {
      message: 'Withdrawal history retrieved successfully',
      data: result.data,
      pagination: {
        page: result.currentPage,
        limit: result.limit,
        total: result.totalItems,
        totalPages: result.totalPages,
      },
    };
  }

  @Get('deposit/history')
  @Roles('user')
  @ApiOperation({ summary: 'Get user deposit history (credit transactions)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Deposit history retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getUserDepositHistory(
    @GetUser() user: UserDocument,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.userService.getUserDepositHistory(
      user._id.toString(),
      page,
      limit,
    );
    return {
      message: 'Deposit history retrieved successfully',
      data: result.data,
      pagination: {
        page: result.currentPage,
        limit: result.limit,
        total: result.totalItems,
        totalPages: result.totalPages,
      },
    };
  }
}

