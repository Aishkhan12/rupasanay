import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateWhatsappGroupDto {
  @ApiPropertyOptional({
    description: 'WhatsApp group invite link opened by the app and website',
    example: 'https://chat.whatsapp.com/XXXXXXXXXXXXXXXXX',
  })
  @IsOptional()
  @IsString()
  groupLink?: string;

  @ApiPropertyOptional({
    description: 'Enable or disable the WhatsApp group button',
    enum: ['Enable', 'Disable'],
    example: 'Enable',
  })
  @IsOptional()
  @IsEnum(['Enable', 'Disable'])
  groupEnable?: string;
}
