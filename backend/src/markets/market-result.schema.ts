import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MarketResultDocument = MarketResult & Document;

export enum Session {
  OPEN = 'open',
  CLOSE = 'close',
}

export enum Percentage {
  YES = 'yes',
  NO = 'no',
}

@Schema({
  timestamps: true,
  collection: 'market_results',
})
export class MarketResult {
  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ type: Types.ObjectId, ref: 'Market', required: true })
  marketsId: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(Session),
    required: true,
  })
  session: Session;

  @Prop({
    type: String,
    enum: Object.values(Percentage),
    required: true,
  })
  percentage: Percentage;

  @Prop({ type: Number, required: false, default: null })
  openPana?: number;

  @Prop({ type: Number, required: false, default: null })
  closePana?: number;

  @Prop({ type: Number, required: false, default: null })
  openDigit?: number;

  @Prop({ type: Number, required: false, default: null })
  closeDigit?: number;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy: Types.ObjectId;

  @Prop({ type: Date, required: false, default: null })
  createdAt?: Date;

  @Prop({ type: Date, required: false, default: null })
  updatedAt?: Date;
}

export const MarketResultSchema = SchemaFactory.createForClass(MarketResult);

// Create compound index for better query performance
MarketResultSchema.index({ marketsId: 1, date: 1, session: 1 });

