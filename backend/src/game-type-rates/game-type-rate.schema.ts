import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type GameTypeRateDocument = GameTypeRate & Document;

@Schema({
  timestamps: true,
  collection: 'game_type_rates',
})
export class GameTypeRate {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true })
  type: string; // 'General' or 'Start Line'

  @Prop({ required: true })
  gameType: string;

  @Prop({ required: true, type: Number, default: 1 })
  multiplyBy: number;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy?: Types.ObjectId;
}

export const GameTypeRateSchema = SchemaFactory.createForClass(GameTypeRate);

// Create unique index on name
GameTypeRateSchema.index({ name: 1 }, { unique: true });

