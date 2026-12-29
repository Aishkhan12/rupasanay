import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WithdrawalRequestDocument = WithdrawalRequest & Document;

export enum WithdrawalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum WithdrawalMethod {
  GPAY = 'gpay',
  PHONEPE = 'phonepe',
  PAYTM = 'paytm',
  BANK = 'bank',
}

@Schema({
  timestamps: true,
  collection: 'withdrawal_requests',
})
export class WithdrawalRequest {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 100 })
  amount: number;

  @Prop({
    type: String,
    enum: Object.values(WithdrawalMethod),
    required: true,
  })
  method: WithdrawalMethod;

  @Prop({
    type: String,
    enum: Object.values(WithdrawalStatus),
    default: WithdrawalStatus.PENDING,
    index: true,
  })
  status: WithdrawalStatus;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  processedBy?: Types.ObjectId;

  @Prop({ type: Date, default: null })
  processedAt?: Date;

  @Prop({ type: String, default: null })
  remarks?: string;

  @Prop({ type: Types.ObjectId, ref: 'BalanceLedger', default: null })
  ledgerId?: Types.ObjectId;
}

export const WithdrawalRequestSchema = SchemaFactory.createForClass(WithdrawalRequest);

// Create indexes for faster queries
WithdrawalRequestSchema.index({ userId: 1, createdAt: -1 });
WithdrawalRequestSchema.index({ status: 1 });
WithdrawalRequestSchema.index({ createdAt: -1 });

