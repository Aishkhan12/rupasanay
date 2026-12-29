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
import { CreateWhatsappGroupDto } from './dto/create-whatsapp-group.dto';
import { WhatsappGroupService } from './whatsapp-group.service';

@ApiTags('WhatsApp Group')
@Controller('whatsapp-group')
export class WhatsappGroupController {
  constructor(private readonly whatsappGroupService: WhatsappGroupService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get the WhatsApp group link (Public - used by the app, website and admin)' })
  @ApiResponse({ status: 200, description: 'WhatsApp group data retrieved successfully' })
  async get() {
    const whatsappGroup = await this.whatsappGroupService.get();
    return {
      message: 'WhatsApp group data retrieved successfully',
      data: whatsappGroup,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Settings', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update the WhatsApp group link (Admin only)' })
  @ApiResponse({ status: 200, description: 'WhatsApp group data saved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async createOrUpdate(
    @Body() createWhatsappGroupDto: CreateWhatsappGroupDto,
    @GetUser() admin: AdminDocument,
  ) {
    const whatsappGroup = await this.whatsappGroupService.createOrUpdate(
      createWhatsappGroupDto,
      admin._id.toString(),
    );
    return {
      message: 'WhatsApp group data saved successfully',
      data: whatsappGroup,
    };
  }
}
