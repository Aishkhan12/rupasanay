import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AmountDocument = Amount & Document;

@Schema({
  timestamps: true,
  collection: 'amounts',
})
export class Amount {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Number, default: 0, required: true })
  balance: number;
}

export const AmountSchema = SchemaFactory.createForClass(Amount);

// Create index for faster queries
AmountSchema.index({ userId: 1 });

