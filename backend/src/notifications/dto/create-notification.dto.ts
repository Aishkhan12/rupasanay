import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum } from 'class-validator';

export enum NotificationType {
  ANNOUNCEMENT = 'announcement',
}

export class CreateNotificationDto {
  @ApiProperty({ description: 'Notification title', example: 'New Update Available' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ description: 'Notification description', example: 'We have released a new version with exciting features.' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: 'Notification type', example: 'announcement', enum: NotificationType, default: NotificationType.ANNOUNCEMENT, required: false })
  @IsOptional()
  @IsEnum(NotificationType)
  type?: NotificationType;
}

