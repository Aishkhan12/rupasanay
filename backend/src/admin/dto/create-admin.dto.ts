import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength, IsMongoId, IsOptional, IsNumber, IsBoolean, ValidateIf } from 'class-validator';

export class CreateAdminDto {
  @ApiProperty({ example: 'John Doe', description: 'Admin full name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 1234567890, description: 'Admin mobile number', required: false })
  @IsNumber()
  @IsOptional()
  mobile?: number;

  @ApiProperty({ example: 'admin@example.com', description: 'Admin email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'SecurePassword123!', description: 'Admin password', minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: false, description: 'Is Super Admin (if true, roleId is not required)', required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isSuperAdmin?: boolean;

  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Role ID (required if isSuperAdmin is false)', required: false })
  @ValidateIf((o) => !o.isSuperAdmin)
  @IsString()
  @IsNotEmpty({ message: 'Role ID is required when isSuperAdmin is false' })
  @IsMongoId({ message: 'Role ID must be a valid MongoDB ObjectId' })
  roleId?: string;

  @ApiProperty({ example: true, description: 'Admin status', required: false, default: true })
  @IsBoolean()
  @IsOptional()
  status?: boolean;
}
