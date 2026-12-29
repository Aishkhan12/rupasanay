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
import { CreateMarqueeMessageDto } from './dto/create-marquee-message.dto';
import { MarqueeMessageService } from './marquee-message.service';

@ApiTags('Marquee Message')
@Controller('marquee-message')
export class MarqueeMessageController {
  constructor(private readonly marqueeMessageService: MarqueeMessageService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get the marquee message (Public - used by the mobile app and admin)' })
  @ApiResponse({ status: 200, description: 'Marquee message retrieved successfully' })
  async get() {
    const marqueeMessage = await this.marqueeMessageService.get();
    return {
      message: 'Marquee message retrieved successfully',
      data: marqueeMessage,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Settings', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update the marquee message (Admin only)' })
  @ApiResponse({ status: 200, description: 'Marquee message saved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async createOrUpdate(
    @Body() createMarqueeMessageDto: CreateMarqueeMessageDto,
    @GetUser() admin: AdminDocument,
  ) {
    const marqueeMessage = await this.marqueeMessageService.createOrUpdate(
      createMarqueeMessageDto,
      admin._id.toString(),
    );
    return {
      message: 'Marquee message saved successfully',
      data: marqueeMessage,
    };
  }
}
