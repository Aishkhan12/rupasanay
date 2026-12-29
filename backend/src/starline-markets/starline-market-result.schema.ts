import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type StarlineMarketResultDocument = StarlineMarketResult & Document;

export enum Percentage {
  YES = 'yes',
  NO = 'no',
}

@Schema({
  timestamps: true,
  collection: 'starline_market_results',
})
export class StarlineMarketResult {
  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ type: Types.ObjectId, ref: 'StarlineMarket', required: true })
  marketsId: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(Percentage),
    required: true,
  })
  percentage: Percentage;

  @Prop({ type: Number, required: false, default: null })
  openPana?: number;

  @Prop({ type: Number, required: false, default: null })
  openDigit?: number;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy: Types.ObjectId;

  @Prop({ type: Date, required: false, default: null })
  createdAt?: Date;

  @Prop({ type: Date, required: false, default: null })
  updatedAt?: Date;
}

export const StarlineMarketResultSchema = SchemaFactory.createForClass(StarlineMarketResult);

// Create compound index for better query performance
StarlineMarketResultSchema.index({ marketsId: 1, date: 1 });
