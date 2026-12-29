import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MarqueeMessageDocument = MarqueeMessage & Document;

@Schema({
  timestamps: true,
})
export class MarqueeMessage {
  @Prop({ type: String, required: true })
  message: string;

  @Prop({ type: String, required: true, default: '#000000' })
  fontColor: string;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy?: Types.ObjectId;
}

export const MarqueeMessageSchema = SchemaFactory.createForClass(MarqueeMessage);
