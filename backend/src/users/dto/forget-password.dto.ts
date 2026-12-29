import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class ForgetPasswordDto {
  @ApiProperty({ example: '9876543210', description: 'User phone number' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[1-9]\d{1,14}$/, { message: 'Invalid phone number format' })
  number: string;

  @ApiProperty({ example: 'NewSecurePassword123!', description: 'New password', minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: 'NewSecurePassword123!', description: 'Confirm password', minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  cpassword: string;
}
