import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MarketDocument = Market & Document;

export enum ActiveDay {
  MONDAY = 'monday',
  TUESDAY = 'tuesday',
  WEDNESDAY = 'wednesday',
  THURSDAY = 'thursday',
  FRIDAY = 'friday',
  SATURDAY = 'saturday',
  SUNDAY = 'sunday',
}

export enum DisableGame {
  YES = 'yes',
  NO = 'no',
}

export enum HideOpen {
  ENABLE = 'enable',
  DISABLE = 'disable',
}

@Schema({
  timestamps: true,
  collection: 'markets',
})
export class Market {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop({ required: true })
  openTime: string;

  @Prop({ required: true })
  closeTime: string;

  @Prop({
    type: [String],
    enum: Object.values(ActiveDay),
    required: true,
    default: [],
  })
  activeDays: ActiveDay[];

  @Prop({
    type: String,
    enum: Object.values(DisableGame),
    required: true,
    default: DisableGame.NO,
  })
  disableGame: DisableGame;

  @Prop({
    type: String,
    enum: Object.values(HideOpen),
    required: true,
    default: HideOpen.DISABLE,
  })
  hideOpen: HideOpen;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy: Types.ObjectId;
}

export const MarketSchema = SchemaFactory.createForClass(Market);

