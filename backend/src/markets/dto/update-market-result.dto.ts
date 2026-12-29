import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Percentage, Session } from '../market-result.schema';

export class UpdateMarketResultDto {
  @ApiProperty({ example: '2025-10-31', description: 'Result date', required: false })
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439011', description: 'Market ID', required: false })
  @IsString()
  @IsOptional()
  marketsId?: string;

  @ApiProperty({
    example: Session.OPEN,
    description: 'Session type',
    enum: Session,
    required: false,
  })
  @IsEnum(Session)
  @IsOptional()
  session?: Session;

  @ApiProperty({
    example: Percentage.YES,
    description: 'Percentage',
    enum: Percentage,
    required: false,
  })
  @IsEnum(Percentage)
  @IsOptional()
  percentage?: Percentage;

  @ApiProperty({ example: 150, description: 'Open Pana number', required: false })
  @IsNumber()
  @IsOptional()
  openPana?: number;

  @ApiProperty({ example: 156, description: 'Close Pana number', required: false })
  @IsNumber()
  @IsOptional()
  closePana?: number;

  @ApiProperty({ example: 62, description: 'Open Digit number', required: false })
  @IsNumber()
  @IsOptional()
  openDigit?: number;

  @ApiProperty({ example: 48, description: 'Close Digit number', required: false })
  @IsNumber()
  @IsOptional()
  closeDigit?: number;
}

