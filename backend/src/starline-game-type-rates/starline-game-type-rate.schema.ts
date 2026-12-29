import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type StarlineGameTypeRateDocument = StarlineGameTypeRate & Document;

@Schema({
  timestamps: true,
  collection: 'starline_game_type_rates',
})
export class StarlineGameTypeRate {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true })
  type: string; // 'Starline'

  @Prop({ required: true })
  gameType: string;

  @Prop({ required: true, type: Number, default: 1 })
  multiplyBy: number;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy?: Types.ObjectId;
}

export const StarlineGameTypeRateSchema = SchemaFactory.createForClass(StarlineGameTypeRate);

StarlineGameTypeRateSchema.index({ name: 1 }, { unique: true });
