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
import { StarlineMarketResultService } from './starline-market-result.service';
import { CreateStarlineMarketResultDto } from './dto/create-starline-market-result.dto';
import { UpdateStarlineMarketResultDto } from './dto/update-starline-market-result.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { AdminDocument } from '../admin/admin.schema';

@ApiTags('Starline Market Results')
@Controller('starline-market-results')
export class StarlineMarketResultController {
  constructor(private readonly starlineMarketResultService: StarlineMarketResultService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new starline market result' })
  @ApiResponse({ status: 201, description: 'Starline market result successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createStarlineMarketResultDto: CreateStarlineMarketResultDto,
    @GetUser() admin: AdminDocument,
  ) {
    await this.starlineMarketResultService.create(
      createStarlineMarketResultDto,
      admin._id.toString(),
    );

    return {
      message: 'Starline market result created successfully',
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all starline market results with optional filters and pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'marketsId', required: false, description: 'Filter by market ID' })
  @ApiQuery({ name: 'date', required: false, description: 'Filter by date (YYYY-MM-DD)' })
  @ApiResponse({ status: 200, description: 'Starline market results retrieved successfully' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('marketsId') marketsId?: string,
    @Query('date') date?: string,
  ) {
    const filters: any = {};
    if (marketsId) filters.marketsId = marketsId;
    if (date) filters.date = date;

    const result = await this.starlineMarketResultService.findAll(filters, page, limit);

    return {
      message: 'Starline market results retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a starline market result by ID' })
  @ApiResponse({ status: 200, description: 'Starline market result retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Starline market result not found' })
  async findOne(@Param('id') id: string) {
    const result = await this.starlineMarketResultService.findOne(id);
    return {
      message: 'Starline market result retrieved successfully',
      data: result,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a starline market result' })
  @ApiResponse({ status: 200, description: 'Starline market result updated successfully' })
  @ApiResponse({ status: 404, description: 'Starline market result not found' })
  async update(
    @Param('id') id: string,
    @Body() updateStarlineMarketResultDto: UpdateStarlineMarketResultDto,
    @GetUser() admin: AdminDocument,
  ) {
    const result = await this.starlineMarketResultService.update(
      id,
      updateStarlineMarketResultDto,
      admin._id.toString(),
    );
    return {
      message: 'Starline market result updated successfully',
      data: result,
    };
  }

  @Post(':id/revert')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revert (delete) a starline market result' })
  @ApiResponse({ status: 200, description: 'Starline market result reverted successfully' })
  @ApiResponse({ status: 404, description: 'Starline market result not found' })
  async revert(@Param('id') id: string) {
    await this.starlineMarketResultService.remove(id);
    return {
      message: 'Starline market result reverted successfully',
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Star Line Markets', 'delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a starline market result' })
  @ApiResponse({ status: 200, description: 'Starline market result deleted successfully' })
  @ApiResponse({ status: 404, description: 'Starline market result not found' })
  async remove(@Param('id') id: string) {
    await this.starlineMarketResultService.remove(id);
    return {
      message: 'Starline market result deleted successfully',
    };
  }
}
