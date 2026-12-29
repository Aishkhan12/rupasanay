import { IsString, IsNotEmpty, IsBoolean, IsArray, ValidateNested, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class PermissionItemDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Route ID' })
  @IsString()
  @IsNotEmpty()
  @IsMongoId()
  routeId: string;

  @ApiProperty({ example: true, description: 'Add permission' })
  @IsBoolean()
  add: boolean;

  @ApiProperty({ example: true, description: 'View permission' })
  @IsBoolean()
  view: boolean;

  @ApiProperty({ example: true, description: 'Edit permission' })
  @IsBoolean()
  edit: boolean;

  @ApiProperty({ example: false, description: 'Delete permission' })
  @IsBoolean()
  delete: boolean;
}

export class CreatePermissionDto {
  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Role ID' })
  @IsString()
  @IsNotEmpty()
  @IsMongoId()
  roleId: string;

  @ApiProperty({ type: [PermissionItemDto], description: 'Array of permissions' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PermissionItemDto)
  permission: PermissionItemDto[];
}

