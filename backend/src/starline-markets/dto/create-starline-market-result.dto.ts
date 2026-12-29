import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Percentage } from '../starline-market-result.schema';

export class CreateStarlineMarketResultDto {
  @ApiProperty({ example: '2025-10-31', description: 'Result date' })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ example: '6916178c703aac49b12f603c', description: 'Starline Market ID' })
  @IsString()
  @IsNotEmpty()
  marketsId: string;

  @ApiProperty({
    example: Percentage.NO,
    description: 'Percentage',
    enum: Percentage,
  })
  @IsEnum(Percentage)
  @IsNotEmpty()
  percentage: Percentage;

  @ApiProperty({ example: 150, description: 'Pana number', required: false })
  @IsNumber()
  @IsOptional()
  pana?: number;

  @ApiProperty({ example: 6, description: 'Digit number', required: false })
  @IsNumber()
  @IsOptional()
  digit?: number;
}
