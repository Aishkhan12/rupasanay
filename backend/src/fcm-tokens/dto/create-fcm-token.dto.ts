import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateFcmTokenDto {
  @ApiProperty({
    example: 'fcm_token_string_here',
    description: 'FCM token string'
  })
  @IsString()
  @IsNotEmpty()
  token: string;
}

