import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { MarketService } from './market.service';
import { CreateMarketDto } from './dto/create-market.dto';
import { UpdateMarketDto } from './dto/update-market.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { AdminDocument } from '../admin/admin.schema';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Markets')
@Controller('markets')
export class MarketController {
  constructor(private readonly marketService: MarketService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new market' })
  @ApiResponse({ status: 201, description: 'Market successfully created' })
  @ApiResponse({ status: 409, description: 'Market with this name already exists' })
  async create(
    @Body() createMarketDto: CreateMarketDto,
    @GetUser() admin: AdminDocument,
  ) {
    const market = await this.marketService.create(createMarketDto, admin._id.toString());
    return {
      message: 'Market created successfully',
      data: market,
    };
  }

  // Specific routes must come before parameterized routes
  @Get('mobile')
  @Public()
  @ApiOperation({ summary: 'Get all markets for website/app (hidden markets excluded) with pagination - Public endpoint' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Markets retrieved successfully for mobile' })
  async findAllForMobile(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.marketService.findAllForMobile(page, limit);
    return {
      message: 'Markets retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all markets for admin (with full details) with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Markets retrieved successfully for admin' })
  async findAllForAdmin(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.marketService.findAllForAdmin(page, limit);
    return {
      message: 'Markets retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('list')
  @Public()
  @ApiOperation({ summary: 'Get market list with name, start time, and close time' })
  @ApiResponse({ status: 200, description: 'Market list retrieved successfully' })
  async getMarketList() {
    const markets = await this.marketService.getMarketList();
    return {
      message: 'Market list retrieved successfully',
      data: markets,
    };
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a market by ID' })
  @ApiResponse({ status: 200, description: 'Market retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Market not found' })
  async findOne(@Param('id') id: string) {
    const market = await this.marketService.findOne(id);
    return {
      message: 'Market retrieved successfully',
      data: market,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a market' })
  @ApiResponse({ status: 200, description: 'Market updated successfully' })
  @ApiResponse({ status: 404, description: 'Market not found' })
  @ApiResponse({ status: 409, description: 'Market with this name already exists' })
  async update(
    @Param('id') id: string,
    @Body() updateMarketDto: UpdateMarketDto,
    @GetUser() admin: AdminDocument,
  ) {
    const market = await this.marketService.update(id, updateMarketDto, admin._id.toString());
    return {
      message: 'Market updated successfully',
      data: market,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a market' })
  @ApiResponse({ status: 200, description: 'Market deleted successfully' })
  @ApiResponse({ status: 404, description: 'Market not found' })
  async remove(@Param('id') id: string) {
    await this.marketService.remove(id);
    return {
      message: 'Market deleted successfully',
    };
  }
}

