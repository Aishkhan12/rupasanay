import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PermissionService } from './permission.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { AdminDocument } from '../admin/admin.schema';

@ApiTags('Permissions')
@Controller('permissions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Create permissions for a role' })
  @ApiResponse({ status: 201, description: 'Permissions successfully created' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  @ApiResponse({ status: 404, description: 'Role or route not found' })
  async create(
    @Body() createPermissionDto: CreatePermissionDto,
    @GetUser() admin: AdminDocument,
  ) {
    await this.permissionService.create(createPermissionDto, admin._id.toString());
    return {
      message: 'Permissions created successfully',
    };
  }

  @Get(':roleId')
  @Roles('admin')
  @ApiOperation({ summary: 'Get permissions by role ID' })
  @ApiResponse({ status: 200, description: 'Permissions retrieved successfully' })
  @ApiResponse({ status: 400, description: 'Invalid role ID' })
  async findByRoleId(@Param('roleId') roleId: string) {
    const data = await this.permissionService.findByRoleId(roleId);
    return {
      message: 'Permissions retrieved successfully',
      data,
    };
  }
}

