import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetUser } from '../common/decorators/get-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UserDocument } from '../users/user.schema';
import { CreateFcmTokenDto } from './dto/create-fcm-token.dto';
import { FcmTokenService } from './fcm-token.service';

@ApiTags('FCM Tokens')
@Controller('fcm-tokens')
export class FcmTokenController {
  constructor(private readonly fcmTokenService: FcmTokenService) { }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Save or update FCM token for authenticated user' })
  @ApiResponse({ status: 201, description: 'FCM token saved successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async saveToken(
    @Body() createFcmTokenDto: CreateFcmTokenDto,
    @GetUser() user: UserDocument,
  ) {
    const fcmToken = await this.fcmTokenService.createOrUpdate({
      token: createFcmTokenDto.token,
      userId: user._id.toString(),
    });

    return {
      message: 'FCM token saved successfully',
      data: fcmToken,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all FCM tokens for authenticated user' })
  @ApiResponse({ status: 200, description: 'FCM tokens retrieved successfully' })
  async getUserTokens(@GetUser() user: UserDocument) {
    const tokens = await this.fcmTokenService.findByUserId(user._id.toString());
    return {
      message: 'FCM tokens retrieved successfully',
      data: tokens,
    };
  }

  @Delete('all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove all FCM tokens for authenticated user' })
  @ApiResponse({ status: 200, description: 'All FCM tokens removed successfully' })
  async removeAllTokens(@GetUser() user: UserDocument) {
    await this.fcmTokenService.removeAllByUserId(user._id.toString());
    return {
      message: 'All FCM tokens removed successfully',
    };
  }

  @Delete(':token')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove specific FCM token for authenticated user' })
  @ApiResponse({ status: 200, description: 'FCM token removed successfully' })
  @ApiResponse({ status: 404, description: 'FCM token not found' })
  async removeToken(
    @Param('token') token: string,
    @GetUser() user: UserDocument,
  ) {
    await this.fcmTokenService.remove(user._id.toString(), token);
    return {
      message: 'FCM token removed successfully',
    };
  }
}

