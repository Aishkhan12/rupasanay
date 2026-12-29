import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BidStatus, GameType } from '../bids/bid.schema';
import { BidService } from '../bids/bid.service';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { TransactionType } from '../users/balance-ledger.schema';
import { UpdateWithdrawalStatusDto } from '../users/dto/update-withdrawal-status.dto';
import { UserService } from '../users/user.service';
import { WithdrawalStatus } from '../users/withdrawal-request.schema';
import { AdminDocument } from './admin.schema';
import { AdminService } from './admin.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CreateAdminDto } from './dto/create-admin.dto';
import { LoginAdminDto } from './dto/login-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly userService: UserService,
    private readonly bidService: BidService,
  ) { }

  @Post('register')
  @Roles('admin')
  @RequirePermission('Staff', 'add')
  @ApiOperation({ summary: 'Register a new admin (only a super admin can create a super admin)' })
  @ApiResponse({ status: 201, description: 'Admin successfully registered' })
  @ApiResponse({ status: 409, description: 'Admin already exists' })
  async register(@Body() createAdminDto: CreateAdminDto, @GetUser() admin: AdminDocument) {
    const newAdmin = await this.adminService.create(createAdminDto, admin);
    // Remove password from response
    const { password, ...adminWithoutPassword } = newAdmin.toObject();
    return {
      message: 'Admin registered successfully',
      admin: adminWithoutPassword,
    };
  }

  @Post('login')
  @Public()
  @ApiOperation({ summary: 'Admin login' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    schema: {
      type: 'object',
      properties: {
        admin: { type: 'object' },
        message: { type: 'string', example: 'Login successful' },
        access_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginAdminDto: LoginAdminDto) {
    return this.adminService.login(loginAdminDto);
  }

  @Post('change-password')
  @Roles('admin')
  @RequirePermission('Staff', 'edit', 'adminId')
  @ApiOperation({ summary: 'Change admin password by admin ID' })
  @ApiBody({
    type: ChangePasswordDto,
    examples: {
      example1: {
        summary: 'Change password example',
        description: 'Example request to change admin password using admin ID from admins table',
        value: {
          adminId: '507f1f77bcf86cd799439011',
          newPassword: 'NewSecurePassword123!',
          cpassword: 'NewSecurePassword123!',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid input or passwords do not match' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Account deactivated' })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  async changePassword(@Body() changePasswordDto: ChangePasswordDto, @GetUser() admin: AdminDocument) {
    return this.adminService.changePassword(changePasswordDto, admin);
  }

  @Get('profile')
  @Roles('admin')
  @ApiOperation({ summary: 'Get current admin profile' })
  @ApiResponse({ status: 200, description: 'Current admin profile' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getProfile(@GetUser() admin: AdminDocument) {
    return {
      message: 'Profile retrieved successfully',
      admin,
    };
  }

  @Get('dashboard/stats')
  @Roles('admin')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard statistics retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getDashboardStats() {
    const stats = await this.adminService.getDashboardStats();
    return {
      message: 'Dashboard statistics retrieved successfully',
      data: stats,
    };
  }

  @Get('ledgers')
  @Roles('admin')
  @RequirePermission('Transaction Details', 'view')
  @ApiOperation({ summary: 'Get all ledgers (Master - Admin only) - View all transactions across all users' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Filter by user ID' })
  @ApiQuery({ name: 'particulars', required: false, enum: TransactionType, description: 'Filter by transaction type' })
  @ApiResponse({ status: 200, description: 'All ledgers retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getAllLedgers(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
    @Query('particulars') particulars?: TransactionType,
  ) {
    const result = await this.userService.getAllLedgers({
      page,
      limit,
      userId,
      particulars,
    });
    return {
      message: 'All ledgers retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('deposits/history')
  @Roles('admin')
  @RequirePermission('Deposit History', 'view')
  @ApiOperation({ summary: 'Get all deposit history (Admin only) - View all credit transactions' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Filter by user ID' })
  @ApiResponse({ status: 200, description: 'Deposit history retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getAllDepositHistory(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
  ) {
    const result = await this.userService.getAllDepositHistory(
      page,
      limit,
      userId,
    );
    return {
      message: 'Deposit history retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('bids/winning')
  @Roles('admin')
  @RequirePermission('Bid History', 'view')
  @ApiOperation({ summary: 'Get all winning bids (Master - Admin only) - View all winning bids across all users' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Filter by user ID' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by market ID' })
  @ApiQuery({
    name: 'gameType',
    required: false,
    enum: GameType,
    description: 'Filter by game type',
  })
  @ApiQuery({ name: 'starlineOnly', required: false, type: Boolean, description: 'If true, return only winning bids for starline markets' })
  @ApiResponse({ status: 200, description: 'All winning bids retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getAllWinningBids(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
    @Query('marketId') marketId?: string,
    @Query('gameType') gameType?: string,
    @Query('starlineOnly') starlineOnly?: string,
  ) {
    const result = await this.bidService.findAllWinningBidsForAdmin(
      page,
      limit,
      userId,
      marketId,
      gameType,
      starlineOnly === 'true' || starlineOnly === '1',
    );
    return {
      message: 'All winning bids retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('bids')
  @Roles('admin')
  @RequirePermission('Bid History', 'view')
  @ApiOperation({ summary: 'Get all bids (Master - Admin only) - View all bids across all users' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Filter by user ID' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by market ID' })
  @ApiQuery({
    name: 'gameType',
    required: false,
    enum: GameType,
    description: 'Filter by game type',
  })
  @ApiQuery({ name: 'status', required: false, enum: BidStatus, description: 'Filter by status' })
  @ApiResponse({ status: 200, description: 'All bids retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getAllBids(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('userId') userId?: string,
    @Query('marketId') marketId?: string,
    @Query('gameType') gameType?: string,
    @Query('status') status?: string,
  ) {
    const result = await this.bidService.findAllForAdmin(
      page,
      limit,
      userId,
      marketId,
      gameType,
      status,
    );
    return {
      message: 'All bids retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('general-market-records')
  @Roles('admin')
  @RequirePermission('Market', 'view')
  @ApiOperation({ summary: 'Get General Market Records - Formatted bid data for admin view' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by market ID' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by user name, phone, or market name' })
  @ApiQuery({ name: 'status', required: false, enum: BidStatus, description: 'Filter by status' })
  @ApiResponse({ status: 200, description: 'General market records retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getGeneralMarketRecords(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('marketId') marketId?: string,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    const result = await this.bidService.findAllForGeneralMarketRecords(
      page,
      limit,
      marketId,
      search,
      status,
    );
    return {
      message: 'General market records retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('starline-market-records')
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'view')
  @ApiOperation({ summary: 'Get Starline Market Records - Only starline bids for admin view' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by starline market ID' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search by user name, phone, or market name' })
  @ApiQuery({ name: 'status', required: false, enum: BidStatus, description: 'Filter by status' })
  @ApiResponse({ status: 200, description: 'Starline market records retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getStarlineMarketRecords(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('marketId') marketId?: string,
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    const result = await this.bidService.findAllForStarlineMarketRecords(
      page,
      limit,
      marketId,
      search,
      status,
    );
    return {
      message: 'Starline market records retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('starline-market-data')
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'view')
  @ApiOperation({ summary: 'Get Starline Market Data - Aggregated bid data by game type for starline markets' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'starlineMarketId', required: false, type: String, description: 'Filter by starline market ID' })
  @ApiQuery({ name: 'gameType', required: false, type: String, description: 'Filter by game type' })
  @ApiQuery({ name: 'date', required: false, type: String, description: 'Filter by date (YYYY-MM-DD)' })
  @ApiResponse({ status: 200, description: 'Starline market data retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getStarlineMarketData(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('starlineMarketId') starlineMarketId?: string,
    @Query('gameType') gameType?: string,
    @Query('date') date?: string,
  ) {
    const result = await this.bidService.getStarlineDataResult(
      starlineMarketId,
      gameType,
      'totalAmount',
      date,
      page,
      limit,
    );
    return {
      message: 'Starline market data retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get()
  @Roles('admin')
  @RequirePermission('Staff', 'view')
  @ApiOperation({ summary: 'Get all admins with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'List of all admins' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.adminService.findAll(page, limit);
    return {
      message: 'Admins retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  // Withdrawal Request Endpoints - Must be before @Get(':id') to avoid route conflicts
  @Get('withdrawals')
  @Roles('admin')
  @RequirePermission('Withdraw History', 'view')
  @ApiOperation({ summary: 'Get all withdrawal requests (Admin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'status', required: false, enum: WithdrawalStatus, description: 'Filter by status' })
  @ApiQuery({ name: 'userId', required: false, type: String, description: 'Filter by user ID' })
  @ApiResponse({ status: 200, description: 'Withdrawal requests retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async getAllWithdrawalRequests(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('status') status?: WithdrawalStatus,
    @Query('userId') userId?: string,
  ) {
    const result = await this.userService.getAllWithdrawalRequests(page, limit, status, userId);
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

  @Get(':id')
  @Roles('admin')
  @RequirePermission('Staff', 'view')
  @ApiOperation({ summary: 'Get an admin by ID' })
  @ApiResponse({ status: 200, description: 'Admin retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  async findOne(@Param('id') id: string) {
    const admin = await this.adminService.findOne(id);
    return {
      message: 'Admin retrieved successfully',
      data: admin,
    };
  }

  @Patch(':id')
  @Roles('admin')
  @RequirePermission('Staff', 'edit')
  @ApiOperation({ summary: 'Update an admin' })
  @ApiResponse({ status: 200, description: 'Admin updated successfully' })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 409, description: 'Admin already exists' })
  async update(
    @Param('id') id: string,
    @Body() updateAdminDto: UpdateAdminDto,
    @GetUser() admin: AdminDocument,
  ) {
    const updatedAdmin = await this.adminService.update(id, updateAdminDto, admin);
    return {
      message: 'Admin updated successfully',
      data: updatedAdmin,
    };
  }

  @Delete(':id')
  @Roles('admin')
  @RequirePermission('Staff', 'delete')
  @ApiOperation({ summary: 'Delete an admin' })
  @ApiResponse({ status: 200, description: 'Admin deleted successfully' })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  async remove(@Param('id') id: string) {
    await this.adminService.remove(id);
    return {
      message: 'Admin deleted successfully',
    };
  }

  @Patch(':id/status')
  @Roles('admin')
  @RequirePermission('Staff', 'edit')
  @ApiOperation({ summary: 'Update admin status (active/inactive)' })
  @ApiResponse({ status: 200, description: 'Admin status updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot deactivate super admin' })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateStatusDto,
    @GetUser() admin: AdminDocument,
  ) {
    const updatedAdmin = await this.adminService.updateStatus(
      id,
      updateStatusDto,
      admin._id.toString(),
    );
    // Remove password from response
    const { password, ...adminWithoutPassword } = updatedAdmin.toObject();
    return {
      message: `Admin ${updateStatusDto.status ? 'activated' : 'deactivated'} successfully`,
      data: adminWithoutPassword,
    };
  }

  @Patch('withdrawals/:id/approve')
  @Roles('admin')
  @RequirePermission('Withdraw History', 'edit')
  @ApiOperation({ summary: 'Approve withdrawal request (Admin only)' })
  @ApiResponse({ status: 200, description: 'Withdrawal request approved successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request or insufficient balance' })
  @ApiResponse({ status: 404, description: 'Withdrawal request not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async approveWithdrawalRequest(
    @Param('id') id: string,
    @GetUser() admin: AdminDocument,
    @Body() updateWithdrawalStatusDto: UpdateWithdrawalStatusDto,
  ) {
    const result = await this.userService.approveWithdrawalRequest(
      id,
      admin._id.toString(),
      updateWithdrawalStatusDto.remarks,
    );
    return {
      message: result.message,
      data: result.withdrawalRequest,
    };
  }

  @Patch('withdrawals/:id/reject')
  @Roles('admin')
  @RequirePermission('Withdraw History', 'edit')
  @ApiOperation({ summary: 'Reject withdrawal request (Admin only)' })
  @ApiResponse({ status: 200, description: 'Withdrawal request rejected successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiResponse({ status: 404, description: 'Withdrawal request not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async rejectWithdrawalRequest(
    @Param('id') id: string,
    @GetUser() admin: AdminDocument,
    @Body() updateWithdrawalStatusDto: UpdateWithdrawalStatusDto,
  ) {
    const result = await this.userService.rejectWithdrawalRequest(
      id,
      admin._id.toString(),
      updateWithdrawalStatusDto.remarks,
    );
    return {
      message: result.message,
      data: result.withdrawalRequest,
    };
  }
}
