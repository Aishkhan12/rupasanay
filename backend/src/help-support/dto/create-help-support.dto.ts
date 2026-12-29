import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateHelpSupportDto {
  @ApiPropertyOptional({ description: 'Support contact number', example: '+91 9827690565' })
  @IsOptional()
  @IsString()
  supportNumber?: string;

  @ApiPropertyOptional({ description: 'Telegram channel/group link', example: 'https://t.me/Ridhigame' })
  @IsOptional()
  @IsString()
  telegramLink?: string;

  @ApiPropertyOptional({ description: 'Enable or disable WhatsApp support', enum: ['Enable', 'Disable'], example: 'Enable' })
  @IsOptional()
  @IsEnum(['Enable', 'Disable'])
  whatsappEnable?: string;

  @ApiPropertyOptional({ description: 'Enable or disable maintenance mode', enum: ['Enable', 'Disable'], example: 'Disable' })
  @IsOptional()
  @IsEnum(['Enable', 'Disable'])
  maintainanceModeEnable?: string;

  @ApiPropertyOptional({ description: 'Support time availability', example: '10:00 AM - 10:00 PM' })
  @IsOptional()
  @IsString()
  supportTime?: string;

  @ApiPropertyOptional({ description: 'WhatsApp number for support', example: '9827690565' })
  @IsOptional()
  @IsString()
  whatsappNumber?: string;

  @ApiPropertyOptional({ description: 'Enable or disable Telegram support', enum: ['Enable', 'Disable'], example: 'Enable' })
  @IsOptional()
  @IsEnum(['Enable', 'Disable'])
  telegramEnable?: string;
}

