import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class AdminChangePasswordDto {
  @ApiProperty({ example: 'NewSecurePassword123!', description: 'New password', minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'NewSecurePassword123!', description: 'Confirm new password', minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  cpassword: string;
}

