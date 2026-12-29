import { IsString, IsNotEmpty, IsArray, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ActiveDay, DisableGame, HideOpen } from '../market.schema';

export class CreateMarketDto {
  @ApiProperty({ example: 'Kalyan Market', description: 'Market name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '09:00', description: 'Market open time' })
  @IsString()
  @IsNotEmpty()
  openTime: string;

  @ApiProperty({ example: '21:00', description: 'Market close time' })
  @IsString()
  @IsNotEmpty()
  closeTime: string;

  @ApiProperty({
    example: [ActiveDay.MONDAY, ActiveDay.TUESDAY],
    description: 'Active days',
    enum: ActiveDay,
    isArray: true,
  })
  @IsArray()
  @IsEnum(ActiveDay, { each: true })
  @IsNotEmpty()
  activeDays: ActiveDay[];

  @ApiProperty({
    example: DisableGame.NO,
    description: 'Yes = users cannot play this market on website or app',
    enum: DisableGame,
    default: DisableGame.NO,
    required: false,
  })
  @IsEnum(DisableGame)
  @IsOptional()
  disableGame?: DisableGame;

  @ApiProperty({
    example: HideOpen.DISABLE,
    description: 'Enable = hide this market from website and app users',
    enum: HideOpen,
    default: HideOpen.DISABLE,
    required: false,
  })
  @IsEnum(HideOpen)
  @IsOptional()
  hideOpen?: HideOpen;
}

