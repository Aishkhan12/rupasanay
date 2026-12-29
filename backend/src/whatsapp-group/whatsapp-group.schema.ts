import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WhatsappGroupDocument = WhatsappGroup & Document;

@Schema({
  timestamps: true,
})
export class WhatsappGroup {
  @Prop({ type: String, default: '' })
  groupLink: string;

  @Prop({ type: String, enum: ['Enable', 'Disable'], default: 'Enable' })
  groupEnable: string;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy?: Types.ObjectId;
}

export const WhatsappGroupSchema = SchemaFactory.createForClass(WhatsappGroup);
