import {
  BadRequestException,
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserDocument } from '../users/user.schema';
import { BidStatus, GameType } from './bid.schema';
import { BidService } from './bid.service';
import { CreateBidDto } from './dto/create-bid.dto';

@ApiTags('Bids')
@Controller('bids')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BidController {
  constructor(private readonly bidService: BidService) { }

  @Post()
  @Roles('user')
  @ApiOperation({ summary: 'Create bids - creates separate bid for each item in bidTable (User only)' })
  @ApiResponse({ status: 201, description: 'Bids created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid bid data or insufficient balance' })
  @ApiResponse({ status: 404, description: 'Market or user not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async create(@Body() createBidDto: CreateBidDto, @GetUser() user: UserDocument) {
    const result = await this.bidService.create(createBidDto, user._id.toString());
    const isArray = Array.isArray(result);
    return {
      message: isArray
        ? `${result.length} bids created successfully`
        : 'Bid created successfully',
      data: result,
      count: isArray ? result.length : 1,
    };
  }

  @Post('starline')
  @Roles('user')
  @ApiOperation({ summary: 'Create Starline bids - for starline markets only (User only)' })
  @ApiResponse({ status: 201, description: 'Starline bids created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid bid data, insufficient balance, or open time passed' })
  @ApiResponse({ status: 404, description: 'Starline market or user not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async createStarline(@Body() createBidDto: CreateBidDto, @GetUser() user: UserDocument) {
    const result = await this.bidService.createStarline(createBidDto, user._id.toString());
    const isArray = Array.isArray(result);
    return {
      success: true,
      message: isArray
        ? `${result.length} starline bids created successfully`
        : 'Starline bid created successfully',
      data: result,
      count: isArray ? result.length : 1,
    };
  }

  @Get()
  @Roles('user')
  @ApiOperation({ summary: 'Get all bids for current user with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by market ID' })
  @ApiQuery({
    name: 'gameType',
    required: false,
    enum: GameType,
    description: 'Filter by game type (single_digit, single_pana, double_pana, triple_pana, sp_motor, dp_motor, half_sangam, full_sangam, group_jodi, group_pana, jodi_digit)',
  })
  @ApiQuery({ name: 'status', required: false, enum: BidStatus, description: 'Filter by status' })
  @ApiQuery({ name: 'marketType', required: false, type: String, description: 'Filter by market type: "main" or "starline"' })
  @ApiResponse({ status: 200, description: 'Bids retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async findAll(
    @GetUser() user: UserDocument,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('marketId') marketId?: string,
    @Query('gameType') gameType?: string,
    @Query('status') status?: string,
    @Query('marketType') marketType?: string,
  ) {
    const result = await this.bidService.findAllByUser(
      user._id.toString(),
      page,
      limit,
      marketId,
      gameType,
      status,
      marketType,
    );
    return {
      message: 'All bids retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('winning')
  @Roles('user')
  @ApiOperation({ summary: 'Get winning bids for current user' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by market ID' })
  @ApiQuery({
    name: 'gameType',
    required: false,
    enum: GameType,
    description: 'Filter by game type',
  })
  @ApiQuery({ name: 'marketType', required: false, type: String, description: 'Filter by market type: "main" or "starline"' })
  @ApiResponse({ status: 200, description: 'Winning bids retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getWinningBids(
    @GetUser() user: UserDocument,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('marketId') marketId?: string,
    @Query('gameType') gameType?: string,
    @Query('marketType') marketType?: string,
  ) {
    const result = await this.bidService.findWinningBidsByUser(
      user._id.toString(),
      page,
      limit,
      marketId,
      gameType,
      marketType,
    );
    return {
      message: 'Winning bids retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('data-result')
  @Roles('user')
  @ApiOperation({ summary: 'Get aggregated bid data by bid number' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by market ID' })
  @ApiQuery({
    name: 'gameType',
    required: false,
    enum: GameType,
    description: 'Filter by game type',
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    type: String,
    enum: ['bidsNumber', 'totalAmount', 'totalBidsUserCount'],
    description: 'Field to sort by (default: bidsNumber)',
  })
  @ApiQuery({
    name: 'date',
    required: false,
    type: String,
    description: 'Filter by date (YYYY-MM-DD)',
  })
  @ApiQuery({
    name: 'session',
    required: false,
    type: String,
    enum: ['open', 'close'],
    description: 'Filter by session (open or close)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Data result retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getDataResult(
    @Query('marketId') marketId?: string,
    @Query('gameType') gameType?: string,
    @Query('sortBy') sortBy?: string,
    @Query('date') date?: string,
    @Query('session') session?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
  ) {
    const result = await this.bidService.getDataResult(
      marketId,
      gameType,
      sortBy,
      date,
      session,
      page,
      limit,
    );
    return {
      message: 'Data result retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('data-result/:id/records')
  @Roles('user')
  @ApiOperation({ summary: 'Get bid records by digit and type (from market data)' })
  @ApiParam({ name: 'id', description: 'Bid identifier in format: digit_type (e.g., 47_open)' })
  @ApiQuery({ name: 'marketId', required: false, type: String, description: 'Filter by market ID' })
  @ApiQuery({ name: 'date', required: false, type: String, description: 'Filter by date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Bid records retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async getBidRecordsByDigitAndType(
    @Param('id') id: string,
    @Query('marketId') marketId?: string,
    @Query('date') date?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number = 10,
  ) {
    // Parse id format: digit_type (e.g., "47_open")
    const parts = id.split('_');
    if (parts.length < 2) {
      throw new BadRequestException('Invalid bid identifier format. Expected format: digit_type');
    }

    const digit = parts[0];
    const type = parts.slice(1).join('_'); // Handle cases where type might have underscores

    const result = await this.bidService.getBidRecordsByDigitAndType(
      digit,
      type,
      marketId,
      date,
      page,
      limit,
    );
    return {
      message: 'Bid records retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('profit-bids')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Get profit analysis for winning bids' })
  @ApiQuery({
    name: 'period',
    required: false,
    type: String,
    enum: ['today', 'yesterday', 'lastweek', 'lastmonth', 'allyear'],
    description: 'Time period filter: today, yesterday, lastweek, lastmonth, allyear (default: all time)',
  })
  @ApiQuery({
    name: 'marketId',
    required: false,
    type: String,
    description: 'Filter by market ID',
  })
  @ApiQuery({
    name: 'date',
    required: false,
    type: String,
    description: 'Filter by specific date (YYYY-MM-DD format)',
  })
  @ApiResponse({ status: 200, description: 'Profit bids retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin or User access required' })
  async getProfitBids(
    @Query('period') period?: string,
    @Query('marketId') marketId?: string,
    @Query('date') date?: string,
  ) {
    const result = await this.bidService.getProfitBids(period, marketId, date);
    return {
      message: 'Profit bids retrieved successfully',
      data: result,
    };
  }

  @Get('yearly-profit-bids')
  @Roles('admin', 'user')
  @ApiOperation({ summary: 'Get yearly profit analysis with month-wise breakdown' })
  @ApiQuery({
    name: 'year',
    required: false,
    type: Number,
    description: 'Filter by specific year (e.g., 2024). If not provided, returns all years',
  })
  @ApiQuery({
    name: 'marketId',
    required: false,
    type: String,
    description: 'Filter by market ID',
  })
  @ApiQuery({
    name: 'date',
    required: false,
    type: String,
    description: 'Filter by specific date (YYYY-MM-DD format). Takes priority over year.',
  })
  @ApiResponse({ status: 200, description: 'Yearly profit bids retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin or User access required' })
  async getYearlyProfitBids(
    @Query('year') year?: string,
    @Query('marketId') marketId?: string,
    @Query('date') date?: string,
  ) {
    const yearNumber = year ? parseInt(year, 10) : undefined;
    const result = await this.bidService.getYearlyProfitBids(yearNumber, marketId, date);
    return {
      message: 'Yearly profit bids retrieved successfully',
      data: result,
    };
  }

  @Get(':id')
  @Roles('user')
  @ApiOperation({ summary: 'Get a bid by ID' })
  @ApiResponse({ status: 200, description: 'Bid retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Bid not found' })
  @ApiResponse({ status: 403, description: 'Forbidden - User access required' })
  async findOne(@Param('id') id: string, @GetUser() user: UserDocument) {
    const bid = await this.bidService.findOne(id, user._id.toString());
    return {
      message: 'Bid retrieved successfully',
      data: bid,
    };
  }
}

