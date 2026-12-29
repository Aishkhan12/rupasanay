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
import { RouteService } from './route.service';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { AdminDocument } from '../admin/admin.schema';

@ApiTags('Routes')
@Controller('routes')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class RouteController {
  constructor(private readonly routeService: RouteService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Create a new admin route' })
  @ApiResponse({ status: 201, description: 'Route successfully created' })
  @ApiResponse({ status: 409, description: 'Route already exists' })
  async create(
    @Body() createRouteDto: CreateRouteDto,
    @GetUser() admin: AdminDocument,
  ) {
    const route = await this.routeService.create(createRouteDto, admin._id.toString());
    return {
      message: 'Route created successfully',
      data: route,
    };
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Get all admin routes with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiResponse({ status: 200, description: 'Routes retrieved successfully' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    const result = await this.routeService.findAll(page, limit);
    return {
      message: 'Routes retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Get a route by ID' })
  @ApiResponse({ status: 200, description: 'Route retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Route not found' })
  async findOne(@Param('id') id: string) {
    const route = await this.routeService.findOne(id);
    return {
      message: 'Route retrieved successfully',
      data: route,
    };
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Update a route' })
  @ApiResponse({ status: 200, description: 'Route updated successfully' })
  @ApiResponse({ status: 404, description: 'Route not found' })
  @ApiResponse({ status: 409, description: 'Route already exists' })
  async update(
    @Param('id') id: string,
    @Body() updateRouteDto: UpdateRouteDto,
    @GetUser() admin: AdminDocument,
  ) {
    const route = await this.routeService.update(id, updateRouteDto, admin._id.toString());
    return {
      message: 'Route updated successfully',
      data: route,
    };
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Delete a route' })
  @ApiResponse({ status: 200, description: 'Route deleted successfully' })
  @ApiResponse({ status: 404, description: 'Route not found' })
  async remove(@Param('id') id: string) {
    await this.routeService.remove(id);
    return {
      message: 'Route deleted successfully',
    };
  }
}

