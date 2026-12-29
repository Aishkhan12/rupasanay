import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RouteDocument = Route & Document;

@Schema({
  timestamps: true,
  collection: 'adminRoutes',
})
export class Route {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  path: string;

  @Prop({ required: true })
  icon: string;

  @Prop({ required: false, default: null })
  parent: string;

  @Prop({ required: false, default: null })
  menuMaster: string;

  @Prop({ required: true, default: true })
  status: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy: Types.ObjectId;
}

export const RouteSchema = SchemaFactory.createForClass(Route);

