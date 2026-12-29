import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateGameTypeRateDto {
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

