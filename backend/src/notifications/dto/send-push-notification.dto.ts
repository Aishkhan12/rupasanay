import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsObject, IsArray, ArrayMinSize } from 'class-validator';

export class SendPushNotificationDto {
  @ApiProperty({ 
    description: 'User ID to send notification to', 
    example: '65a1b2c3d4e5f6g7h8i9j0k1' 
  })
  @IsNotEmpty()
  @IsString()
  userId: string;

  @ApiProperty({ 
    description: 'Notification title', 
    example: 'New Update Available' 
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ 
    description: 'Notification body/message', 
    example: 'We have released a new version with exciting features.' 
  })
  @IsNotEmpty()
  @IsString()
  body: string;

  @ApiProperty({ 
    description: 'Optional additional data payload', 
    example: { type: 'update', version: '1.0.0' },
    required: false 
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;
}

export class SendPushNotificationToMultipleDto {
  @ApiProperty({ 
    description: 'Array of user IDs to send notification to', 
    example: ['65a1b2c3d4e5f6g7h8i9j0k1', '65a1b2c3d4e5f6g7h8i9j0k2'],
    type: [String]
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  userIds: string[];

  @ApiProperty({ 
    description: 'Notification title', 
    example: 'New Update Available' 
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ 
    description: 'Notification body/message', 
    example: 'We have released a new version with exciting features.' 
  })
  @IsNotEmpty()
  @IsString()
  body: string;

  @ApiProperty({ 
    description: 'Optional additional data payload', 
    example: { type: 'update', version: '1.0.0' },
    required: false 
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;
}

export class SendPushNotificationToAllDto {
  @ApiProperty({ 
    description: 'Notification title', 
    example: 'New Update Available' 
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ 
    description: 'Notification body/message', 
    example: 'We have released a new version with exciting features.' 
  })
  @IsNotEmpty()
  @IsString()
  body: string;

  @ApiProperty({ 
    description: 'Optional additional data payload', 
    example: { type: 'update', version: '1.0.0' },
    required: false 
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, any>;
}

