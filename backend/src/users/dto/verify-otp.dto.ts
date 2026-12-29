import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class VerifyOtpDto {
  @ApiProperty({ example: '9876543210', description: 'User phone number' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[1-9]\d{1,14}$/, { message: 'Invalid phone number format' })
  number: string;

  @ApiProperty({ example: '123456', description: 'OTP code', minLength: 4, maxLength: 6 })
  @IsString()
  @IsNotEmpty()
  @Length(4, 6)
  otp: string;
}

