import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe, Post,
  Query,
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminDocument } from '../admin/admin.schema';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateNotificationDto } from './dto/create-notification.dto';
import {
  SendPushNotificationDto,
  SendPushNotificationToAllDto,
  SendPushNotificationToMultipleDto
} from './dto/send-push-notification.dto';
import { NotificationService } from './notification.service';

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Notifications', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new notification (Admin only)' })
  @ApiResponse({ status: 201, description: 'Notification created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createNotificationDto: CreateNotificationDto,
    @GetUser() admin: AdminDocument,
  ) {
    const notification = await this.notificationService.create(
      createNotificationDto,
      admin._id.toString(),
    );
    return {
      message: 'Notification created successfully',
      data: notification,
    };
  }

  // Public/mobile endpoint to fetch active notifications (no auth required)
  @Get('mobile')
  @Public()
  @ApiOperation({ summary: 'Get active notifications for mobile app (public)' })
  @ApiQuery({ name: 'userId', required: true, type: String, description: 'User ID to fetch notifications for' })
  @ApiResponse({ status: 200, description: 'Notifications retrieved successfully' })
  async getMobileNotifications(@Query('userId') userId: string) {
    if (!userId) {
      return {
        message: 'User ID is required',
        data: [],
      };
    }

    // Fetch active notifications for the user from Firestore
    const result = await this.notificationService.findAll(1, 50, true, userId);

    // Return only necessary fields for mobile app
    const data = result.data.map((item: any) => ({
      _id: item._id,
      title: item.title,
      description: item.description,
      type: item.type || 'announcement',
      isRead: item.isRead || false,
      createdAt: item.createdAt,
    }));

    return {
      message: 'Notifications retrieved successfully',
      data,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Notifications', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all notifications with pagination (Admin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean, description: 'Filter by active status' })
  @ApiQuery({ name: 'type', required: false, type: String, description: 'Filter by notification type' })
  @ApiResponse({ status: 200, description: 'Notifications retrieved successfully' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('isActive') isActive?: string,
    @Query('type') type?: string,
  ) {
    const isActiveFilter = isActive === undefined ? undefined : isActive === 'true';
    const result = await this.notificationService.findAll(page, limit, isActiveFilter, undefined, type);

    return {
      message: 'Notifications retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Notifications', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a notification by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Notification retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async findOne(@Param('id') id: string) {
    const notification = await this.notificationService.findOne(id);
    return {
      message: 'Notification retrieved successfully',
      data: notification,
    };
  }


  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Notifications', 'delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a notification (Admin only)' })
  @ApiResponse({ status: 200, description: 'Notification deleted successfully' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async remove(@Param('id') id: string) {
    await this.notificationService.remove(id);
    return {
      message: 'Notification deleted successfully',
    };
  }

  @Post('push/send')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Notifications', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send push notification to a specific user (Admin only)' })
  @ApiResponse({ status: 200, description: 'Push notification sent successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async sendPushNotification(@Body() sendPushNotificationDto: SendPushNotificationDto) {
    const result = await this.notificationService.sendPushNotification(
      sendPushNotificationDto.userId,
      sendPushNotificationDto.title,
      sendPushNotificationDto.body,
      sendPushNotificationDto.data,
    );
    return {
      message: result.message,
      success: result.success,
    };
  }

  @Post('push/send-multiple')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Notifications', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send push notification to multiple users (Admin only)' })
  @ApiResponse({ status: 200, description: 'Push notifications sent successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async sendPushNotificationToMultiple(
    @Body() sendPushNotificationDto: SendPushNotificationToMultipleDto,
  ) {
    const result = await this.notificationService.sendPushNotificationToMultiple(
      sendPushNotificationDto.userIds,
      sendPushNotificationDto.title,
      sendPushNotificationDto.body,
      sendPushNotificationDto.data,
    );
    return {
      message: `Sent ${result.success} out of ${result.total} notifications`,
      success: result.success,
      failed: result.failed,
      total: result.total,
    };
  }

  @Post('push/send-all')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Notifications', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send push notification to all users (broadcast) (Admin only)' })
  @ApiResponse({ status: 200, description: 'Broadcast notification sent successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async sendPushNotificationToAll(
    @Body() sendPushNotificationDto: SendPushNotificationToAllDto,
  ) {
    const result = await this.notificationService.sendPushNotificationToAll(
      sendPushNotificationDto.title,
      sendPushNotificationDto.body,
      sendPushNotificationDto.data,
    );
    return {
      message: `Broadcast notification sent: ${result.success} success, ${result.failed} failed`,
      success: result.success,
      failed: result.failed,
      total: result.total,
    };
  }

  @Post('push/resend')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Notifications', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Resend an existing notification as push to all users (Admin only)' })
  @ApiResponse({ status: 200, description: 'Notification resent successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async resendPushNotificationToAll(
    @Body() sendPushNotificationDto: SendPushNotificationToAllDto,
  ) {
    const result = await this.notificationService.resendPushNotificationToAll(
      sendPushNotificationDto.title,
      sendPushNotificationDto.body,
    );
    return {
      message: `Notification resent: ${result.success} success, ${result.failed} failed`,
      success: result.success,
      failed: result.failed,
      total: result.total,
    };
  }
}
