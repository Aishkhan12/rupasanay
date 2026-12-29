import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BalanceLedgerDocument = BalanceLedger & Document;

export enum TransactionType {
  ALL = 'All',
  DEPOSIT = 'Deposit',
  GAME_AMOUNT = 'Game Amount',
  WIN_AMOUNT = 'Win Amount',
  WITHDRAWAL = 'Withdrawal',
}

@Schema({
  timestamps: true,
  collection: 'balance_ledgers',
})
export class BalanceLedger {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(TransactionType),
    required: true,
  })
  particulars: TransactionType;

  @Prop({ type: Number, default: 0 })
  debit: number;

  @Prop({ type: Number, default: 0 })
  credit: number;

  @Prop({ type: Number, required: true })
  balance: number;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  createdBy?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Bid', default: null, index: true })
  bidId?: Types.ObjectId;

  @Prop({ type: String, default: null })
  remarks?: string;
}

export const BalanceLedgerSchema = SchemaFactory.createForClass(BalanceLedger);

// Create indexes for faster queries
BalanceLedgerSchema.index({ userId: 1, createdAt: -1 });
BalanceLedgerSchema.index({ particulars: 1 });
BalanceLedgerSchema.index({ particulars: 1, createdAt: -1, userId: 1 });

