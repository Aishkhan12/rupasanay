import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminDocument } from '../admin/admin.schema';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateHelpSupportDto } from './dto/create-help-support.dto';
import { HelpSupportService } from './help-support.service';

@ApiTags('Help and Support')
@Controller('help-support')
export class HelpSupportController {
  constructor(private readonly helpSupportService: HelpSupportService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get Help and Support data (Public - Available for both mobile and admin)' })
  @ApiResponse({ status: 200, description: 'Help and Support data retrieved successfully' })
  async get() {
    const helpSupport = await this.helpSupportService.get();
    return {
      message: 'Help and Support data retrieved successfully',
      data: helpSupport,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Settings', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update Help and Support data (Admin only)' })
  @ApiResponse({ status: 200, description: 'Help and Support data saved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async createOrUpdate(
    @Body() createHelpSupportDto: CreateHelpSupportDto,
    @GetUser() admin: AdminDocument,
  ) {
    const helpSupport = await this.helpSupportService.createOrUpdate(
      createHelpSupportDto,
      admin._id.toString(),
    );
    return {
      message: 'Help and Support data saved successfully',
      data: helpSupport,
    };
  }
}

