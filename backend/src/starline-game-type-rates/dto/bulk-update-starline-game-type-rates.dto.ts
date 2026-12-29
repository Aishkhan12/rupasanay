import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsNumber, IsString, Min, ValidateNested } from 'class-validator';

export class BulkUpdateStarlineGameTypeRateItemDto {
  @ApiProperty({
    example: 'Single Digit',
    description: 'Name of the game type',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'Starline',
    description: 'Type of game (Starline)',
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

export class BulkUpdateStarlineGameTypeRatesDto {
  @ApiProperty({
    type: [BulkUpdateStarlineGameTypeRateItemDto],
    description: 'Array of starline game type rates to update',
    example: [
      {
        name: 'Single Digit',
        type: 'Starline',
        gameType: 'single_digit',
        multiplyBy: 10,
      },
      {
        name: 'Jodi Digit',
        type: 'Starline',
        gameType: 'jodi_digit',
        multiplyBy: 12,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkUpdateStarlineGameTypeRateItemDto)
  rates: BulkUpdateStarlineGameTypeRateItemDto[];
}
