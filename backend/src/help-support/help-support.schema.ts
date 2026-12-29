import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type HelpSupportDocument = HelpSupport & Document;

@Schema({
  timestamps: true,
})
export class HelpSupport {
  @Prop({ type: String })
  supportNumber?: string;

  @Prop({ type: String })
  telegramLink?: string;

  @Prop({ type: String, enum: ['Enable', 'Disable'] })
  whatsappEnable?: string;

  @Prop({ type: String, enum: ['Enable', 'Disable'] })
  maintainanceModeEnable?: string;

  @Prop({ type: String })
  supportTime?: string;

  @Prop({ type: String })
  whatsappNumber?: string;

  @Prop({ type: String, enum: ['Enable', 'Disable'] })
  telegramEnable?: string;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy?: Types.ObjectId;
}

export const HelpSupportSchema = SchemaFactory.createForClass(HelpSupport);

