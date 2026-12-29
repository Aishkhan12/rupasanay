import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class UpdateGameTypeRateDto {
  @ApiProperty({
    example: 'Single Digit',
    description: 'Name of the game type',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    example: 'General',
    description: 'Type of game (General or Start Line)',
    required: false,
  })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiProperty({
    example: 'single_digit',
    description: 'Game type',
    required: false,
  })
  @IsString()
  @IsOptional()
  gameType?: string;

  @ApiProperty({
    example: 10,
    description: 'Multiply by value (rate)',
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  multiplyBy?: number;
}

