import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
export { GameCardType, GameCardTypes } from './game-card-types.constants';

export type BidDocument = Bid & Document;

export enum GameType {
  SINGLE_DIGIT = 'single_digit',
  SINGLE_PANA = 'single_pana',
  DOUBLE_PANA = 'double_pana',
  TRIPLE_PANA = 'triple_pana',
  SP_MOTOR = 'sp_motor',
  DP_MOTOR = 'dp_motor',
  TP_MOTOR = 'tp_motor',
  HALF_SANGAM = 'half_sangam',
  FULL_SANGAM = 'full_sangam',
  GROUP_JODI = 'group_jodi',
  GROUP_PANA = 'group_pana',
  JODI_DIGIT = 'jodi_digit',
  SP_DP_TP = 'sp_dp_tp',
}

export enum BidType {
  OPEN = 'open',
  CLOSE = 'close',
}

export enum BidStatus {
  PENDING = 'pending',
  WON = 'won',
  LOST = 'lost',
  CANCELLED = 'cancelled',
}

/** Whether bid is for starline market or regular market */
export enum MarketType {
  STARLINE = 'starline',
  MAIN = 'main',
}

@Schema({
  timestamps: true,
  collection: 'bids',
})
export class Bid {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  /** Set for regular market bids; null when starlineMarketId is set */
  @Prop({ type: Types.ObjectId, ref: 'Market', default: null, index: true })
  marketId?: Types.ObjectId;

  /** Set for starline market bids only; null for regular market bids */
  @Prop({ type: Types.ObjectId, ref: 'StarlineMarket', default: null, index: true })
  starlineMarketId?: Types.ObjectId;

  /** starline = starlineMarketId is set; regular = marketId is set */
  @Prop({
    type: String,
    enum: Object.values(MarketType),
    default: MarketType.MAIN,
    index: true,
  })
  marketType: MarketType;

  @Prop({
    type: String,
    enum: Object.values(GameType),
    required: true,
    index: true,
  })
  gameType: GameType;

  @Prop({
    type: String,
    enum: Object.values(BidType),
    required: true,
    default: BidType.OPEN,
  })
  type: BidType;

  @Prop({
    type: {
      digit: { type: String, required: true },
      bid: { type: Number, required: true, min: 0 },
    },
    required: true,
    _id: false,
  })
  bidTable: {
    digit: string;
    bid: number;
  };

  @Prop({ type: Number, required: true, min: 0 })
  totalBid: number;

  @Prop({ type: Number, required: true, min: 0 })
  totalPoints: number;

  @Prop({
    type: String,
    enum: Object.values(BidStatus),
    default: BidStatus.PENDING,
    index: true,
  })
  status: BidStatus;

  @Prop({ type: Number, default: 0 })
  winAmount: number;

  @Prop({ type: String, default: null })
  remarks?: string;
}

export const BidSchema = SchemaFactory.createForClass(Bid);

// Create indexes for faster queries
BidSchema.index({ userId: 1, createdAt: -1 });
BidSchema.index({ marketId: 1, status: 1 });
BidSchema.index({ starlineMarketId: 1, status: 1 });
BidSchema.index({ gameType: 1, status: 1 });
BidSchema.index({ userId: 1, marketId: 1, status: 1 });
BidSchema.index({ userId: 1, starlineMarketId: 1, status: 1 });
BidSchema.index({ marketType: 1 });

