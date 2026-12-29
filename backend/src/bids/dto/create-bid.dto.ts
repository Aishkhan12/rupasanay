import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { BidType, GameType } from '../bid.schema';

export class BidTableItemDto {
  @ApiProperty({
    example: '1',
    description: 'Digit or sequence for the bid (can be single digit like "1" or sequence like "123" for pana)',
  })
  @IsString()
  @IsNotEmpty()
  digit: string;

  @ApiProperty({
    example: 120,
    description: 'Bid amount/points for this digit',
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  bid: number;

  @ApiProperty({
    example: 'sp_motor',
    enum: GameType,
    description: 'Game type for this bid item (required when parent gameType is SP_DP_TP)',
    enumName: 'GameType',
    required: false,
  })
  @IsOptional()
  @IsEnum(GameType)
  gameType?: GameType;
}

export class CreateBidDto {
  @ApiProperty({ example: '65a1b2c3d4e5f6g7h8i9j0k1', description: 'Market ID' })
  @IsString()
  @IsNotEmpty()
  marketId: string;

  @ApiProperty({ example: '65a1b2c3d4e5f6g7h8i9j0k1', description: 'Starline Market ID (optional, for starline markets)', required: false })
  @IsString()
  @IsOptional()
  starlineMarketId?: string;

  @ApiProperty({
    example: 'single_digit',
    enum: GameType,
    description: 'Type of game',
    enumName: 'GameType',
  })
  @IsEnum(GameType)
  @IsNotEmpty()
  gameType: GameType;

  @ApiProperty({
    example: 'open',
    enum: BidType,
    description: 'Bid type (open or close)',
    default: 'open',
    enumName: 'BidType',
  })
  @IsEnum(BidType)
  @IsNotEmpty()
  type: BidType;

  @ApiProperty({
    type: [BidTableItemDto],
    example: [
      { digit: '1', bid: 120 },
      { digit: '5', bid: 100 },
      { digit: '7', bid: 500 },
    ],
    description: 'Array of bid items',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BidTableItemDto)
  bidTable: BidTableItemDto[];

  @ApiProperty({
    example: 3,
    description: 'Total number of bids (must match bidTable.length)',
    minimum: 1,
  })
  @IsNumber()
  @Min(0)
  totalBid: number;

  @ApiProperty({
    example: 720,
    description: 'Total points/amount (must match sum of all bids in bidTable)',
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  totalPoints: number;
}

