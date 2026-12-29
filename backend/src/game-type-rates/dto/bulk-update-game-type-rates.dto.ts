import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsNumber, IsString, Min, ValidateNested } from 'class-validator';

export class BulkUpdateGameTypeRateItemDto {
  @ApiProperty({
    example: 'Single Digit',
    description: 'Name of the game type',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'General',
    description: 'Type of game (General or Start Line)',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    example: 'single_digit',
    description: 'Game type',
  })
  @IsString()
  @IsNotEmpty()
  gameType: string;

  @ApiProperty({
    example: 10,
    description: 'Multiply by value (rate)',
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  multiplyBy: number;
}

export class BulkUpdateGameTypeRatesDto {
  @ApiProperty({
    type: [BulkUpdateGameTypeRateItemDto],
    description: 'Array of game type rates to update',
    example: [
      {
        name: 'Single Digit',
        type: 'General',
        gameType: 'single_digit',
        multiplyBy: 10,
      },
      {
        name: 'Jodi Digit',
        type: 'General',
        gameType: 'jodi_digit',
        multiplyBy: 12,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkUpdateGameTypeRateItemDto)
  rates: BulkUpdateGameTypeRateItemDto[];
}

