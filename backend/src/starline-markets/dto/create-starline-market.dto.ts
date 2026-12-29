import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { DisableGame, AutoResultOpen } from '../starline-market.schema';

export class CreateStarlineMarketDto {
  @ApiProperty({ example: 'Kalyan Starline Market', description: 'Starline Market name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '2024-01-01T09:00:00.000Z', description: 'Market open time (Date ISO string or Date object)' })
  @IsNotEmpty({ message: 'openTime is required' })
  @Transform(({ value }) => {
    if (!value) return value;
    // If it's already a Date object, convert to ISO string
    if (value instanceof Date) {
      return value.toISOString();
    }
    // If it's a string, try to parse and convert to ISO
    if (typeof value === 'string') {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toISOString();
      }
      // Return as is if it's already a valid ISO string
      return value;
    }
    return value;
  })
  openTime: string | Date;

  @ApiProperty({
    example: DisableGame.NO,
    description: 'Disable Game',
    enum: DisableGame,
    default: DisableGame.NO,
    required: false,
  })
  @IsEnum(DisableGame)
  @IsOptional()
  disableGame?: DisableGame;

  @ApiProperty({
    example: AutoResultOpen.DISABLE,
    description: 'Auto Result Open',
    enum: AutoResultOpen,
    default: AutoResultOpen.DISABLE,
    required: false,
  })
  @IsEnum(AutoResultOpen)
  @IsOptional()
  autoResultOpen?: AutoResultOpen;
}
