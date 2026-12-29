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
import { StarlineMarketService } from './starline-market.service';
import { CreateStarlineMarketDto } from './dto/create-starline-market.dto';
import { UpdateStarlineMarketDto } from './dto/update-starline-market.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { AdminDocument } from '../admin/admin.schema';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Starline Markets')
@Controller('starline-markets')
export class StarlineMarketController {
  constructor(private readonly starlineMarketService: StarlineMarketService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new starline market' })
  @ApiResponse({ status: 201, description: 'Starline market successfully created' })
  @ApiResponse({ status: 409, description: 'Starline market with this name already exists' })
  async create(
    @Body() createStarlineMarketDto: CreateStarlineMarketDto,
    @GetUser() admin: AdminDocument,
  ) {
    const market = await this.starlineMarketService.create(
      createStarlineMarketDto,
      admin._id.toString(),
    );
    return {
      message: 'Starline market created successfully',
      data: market,
    };
  }

  // Specific routes must come before parameterized routes
  @Get('mobile')
  @Public()
  @ApiOperation({ summary: 'Get all starline markets for mobile app with pagination and latestMarketResult - Public endpoint' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Starline markets retrieved successfully for mobile' })
  async findAllForMobile(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.starlineMarketService.findAllForMobile(page, limit);
    return {
      message: 'Starline markets retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all starline markets for admin (with full details) with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Starline markets retrieved successfully for admin' })
  async findAllForAdmin(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.starlineMarketService.findAllForAdmin(page, limit);
    return {
      message: 'Starline markets retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a starline market by ID' })
  @ApiResponse({ status: 200, description: 'Starline market retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Starline market not found' })
  async findOne(@Param('id') id: string) {
    const market = await this.starlineMarketService.findOne(id);
    return {
      message: 'Starline market retrieved successfully',
      data: market,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a starline market' })
  @ApiResponse({ status: 200, description: 'Starline market updated successfully' })
  @ApiResponse({ status: 404, description: 'Starline market not found' })
  @ApiResponse({ status: 409, description: 'Starline market with this name already exists' })
  async update(
    @Param('id') id: string,
    @Body() updateStarlineMarketDto: UpdateStarlineMarketDto,
    @GetUser() admin: AdminDocument,
  ) {
    const market = await this.starlineMarketService.update(
      id,
      updateStarlineMarketDto,
      admin._id.toString(),
    );
    return {
      message: 'Starline market updated successfully',
      data: market,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a starline market' })
  @ApiResponse({ status: 200, description: 'Starline market deleted successfully' })
  @ApiResponse({ status: 404, description: 'Starline market not found' })
  async remove(@Param('id') id: string) {
    await this.starlineMarketService.remove(id);
    return {
      message: 'Starline market deleted successfully',
    };
  }
}
