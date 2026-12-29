import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    example: '507f1f77bcf86cd799439011',
    description: 'Admin ID from admins table (_id)',
    required: true
  })
  @IsString()
  @IsNotEmpty({ message: 'Admin ID is required' })
  adminId: string;

  @ApiProperty({ example: 'NewSecurePassword123!', description: 'New password', minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  newPassword: string;

  @ApiProperty({ example: 'NewSecurePassword123!', description: 'Confirm new password', minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  cpassword: string;
}

