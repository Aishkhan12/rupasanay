import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type StarlineMarketDocument = StarlineMarket & Document;

export enum DisableGame {
  YES = 'yes',
  NO = 'no',
}

export enum AutoResultOpen {
  ENABLE = 'enable',
  DISABLE = 'disable',
}

@Schema({
  timestamps: true,
  collection: 'starline_markets',
})
export class StarlineMarket {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true })
  openTime: Date;

  @Prop({
    type: String,
    enum: Object.values(DisableGame),
    required: true,
    default: DisableGame.NO,
  })
  disableGame: DisableGame;

  @Prop({
    type: String,
    enum: Object.values(AutoResultOpen),
    required: true,
    default: AutoResultOpen.DISABLE,
  })
  autoResultOpen: AutoResultOpen;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy: Types.ObjectId;
}

export const StarlineMarketSchema = SchemaFactory.createForClass(StarlineMarket);
