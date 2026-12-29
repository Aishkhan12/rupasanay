import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { Percentage, Session } from '../market-result.schema';

export class CreateMarketResultDto {
  @ApiProperty({ example: '2025-10-31', description: 'Result date' })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({ example: '6916178c703aac49b12f603c', description: 'Market ID' })
  @IsString()
  @IsNotEmpty()
  marketsId: string;

  @ApiProperty({
    example: Session.CLOSE,
    description: 'Session type',
    enum: Session,
  })
  @IsEnum(Session)
  @IsNotEmpty()
  session: Session;

  @ApiProperty({
    example: Percentage.NO,
    description: 'Percentage',
    enum: Percentage,
  })
  @IsEnum(Percentage)
  @IsNotEmpty()
  percentage: Percentage;

  @ApiProperty({ example: 150, description: 'Pana number' })
  @IsNumber()
  @IsNotEmpty()
  pana: number;

  @ApiProperty({ example: 6, description: 'Digit number' })
  @IsNumber()
  @IsNotEmpty()
  digit: number;
}

