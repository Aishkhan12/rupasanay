import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UpiDetailsDocument = UpiDetails & Document;

@Schema({
  timestamps: true,
  collection: 'upi_details',
})
export class UpiDetails {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  upiName: string;

  @Prop({ required: true })
  upiId: string; // Can store either UPI ID (username@provider) or UPI Number (10-digit mobile)

  @Prop({ required: false, default: null })
  paymentMethod?: string; // Payment method: 'gpay', 'phonepe', 'paytm'
}

export const UpiDetailsSchema = SchemaFactory.createForClass(UpiDetails);

// Create index on userId for faster queries
UpiDetailsSchema.index({ userId: 1 });

