import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminDocument } from '../admin/admin.schema';
import { GetUser } from '../common/decorators/get-user.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RoleService } from './role.service';

@ApiTags('Roles')
@Controller('roles')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
@ApiBearerAuth()
export class RoleController {
  constructor(private readonly roleService: RoleService) { }

  @Post()
  @Roles('admin')
  @RequirePermission('Staff', 'add')
  @ApiOperation({ summary: 'Create a new role' })
  @ApiResponse({ status: 201, description: 'Role successfully created' })
  @ApiResponse({ status: 409, description: 'Role already exists' })
  async create(
    @Body() createRoleDto: CreateRoleDto,
    @GetUser() admin: AdminDocument,
  ) {
    const role = await this.roleService.create(createRoleDto, admin._id.toString());
    return {
      message: 'Role created successfully',
      data: role,
    };
  }

  @Get()
  @Roles('admin')
  @RequirePermission('Staff', 'view')
  @ApiOperation({ summary: 'Get all roles with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Roles retrieved successfully' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search?: string,
  ) {
    const result = await this.roleService.findAll(page, limit, search);
    return {
      message: 'Roles retrieved successfully',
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
  @ApiOperation({ summary: 'Get a role by ID' })
  @ApiResponse({ status: 200, description: 'Role retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async findOne(@Param('id') id: string) {
    const role = await this.roleService.findOne(id);
    return {
      message: 'Role retrieved successfully',
      data: role,
    };
  }

  @Patch(':id')
  @Roles('admin')
  @RequirePermission('Staff', 'edit')
  @ApiOperation({ summary: 'Update a role' })
  @ApiResponse({ status: 200, description: 'Role updated successfully' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  @ApiResponse({ status: 409, description: 'Role already exists' })
  async update(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
    @GetUser() admin: AdminDocument,
  ) {
    const role = await this.roleService.update(id, updateRoleDto, admin._id.toString());
    return {
      message: 'Role updated successfully',
      data: role,
    };
  }

  @Patch(':id/status')
  @Roles('admin')
  @RequirePermission('Staff', 'edit')
  @ApiOperation({ summary: 'Update role status (active/inactive)' })
  @ApiResponse({ status: 200, description: 'Role status updated successfully' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: { status: boolean },
    @GetUser() admin: AdminDocument,
  ) {
    const role = await this.roleService.updateStatus(id, updateStatusDto.status, admin._id.toString());
    return {
      message: `Role ${updateStatusDto.status ? 'activated' : 'deactivated'} successfully`,
      data: role,
    };
  }

  @Delete(':id')
  @Roles('admin')
  @RequirePermission('Staff', 'delete')
  @ApiOperation({ summary: 'Delete a role' })
  @ApiResponse({ status: 200, description: 'Role deleted successfully' })
  @ApiResponse({ status: 404, description: 'Role not found' })
  async remove(@Param('id') id: string) {
    await this.roleService.remove(id);
    return {
      message: 'Role deleted successfully',
    };
  }
}

