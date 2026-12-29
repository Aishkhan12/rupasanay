import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FcmTokenDocument = FcmToken & Document;

@Schema({
  timestamps: true,
})
export class FcmToken {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, unique: true })
  token: string;
}

export const FcmTokenSchema = SchemaFactory.createForClass(FcmToken);

// Create compound index to ensure one token per user (optional, if you want to allow multiple tokens per user, remove unique constraint)
FcmTokenSchema.index({ userId: 1, token: 1 }, { unique: true });

