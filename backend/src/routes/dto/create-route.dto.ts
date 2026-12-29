import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRouteDto {
  @ApiProperty({ example: 'Dashboard', description: 'Route title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: '/dashboard', description: 'Route path' })
  @IsString()
  @IsNotEmpty()
  path: string;

  @ApiProperty({ example: 'dashboard-icon', description: 'Route icon' })
  @IsString()
  @IsNotEmpty()
  icon: string;

  @ApiProperty({ example: 'Main Menu', description: 'Parent menu', required: false })
  @IsString()
  @IsOptional()
  parent?: string;

  @ApiProperty({ example: 'Menu Master', description: 'Menu master', required: false })
  @IsString()
  @IsOptional()
  menuMaster?: string;
}

