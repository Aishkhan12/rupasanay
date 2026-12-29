import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, NotEquals } from 'class-validator';

export class CreateMarqueeMessageDto {
  @ApiProperty({ description: 'Marquee message shown in the mobile app', example: 'Welcome to RUPA999....' })
  @IsString()
  @NotEquals('')
  message: string;

  @ApiProperty({ description: 'Font color as a 6-digit HEX code', example: '#FF6600' })
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'fontColor must be a valid 6-digit HEX color, for example #FF6600' })
  fontColor: string;
}
