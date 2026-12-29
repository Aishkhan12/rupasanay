import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BankDetailsDocument = BankDetails & Document;

@Schema({
  timestamps: true,
  collection: 'bank_details',
})
export class BankDetails {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  bankName: string;

  @Prop({ required: true })
  accountHolderName: string;

  @Prop({ required: true })
  accountNumber: string;

  @Prop({ required: true })
  ifscCode: string;
}

export const BankDetailsSchema = SchemaFactory.createForClass(BankDetails);

// Create index on userId for faster queries
BankDetailsSchema.index({ userId: 1 });

