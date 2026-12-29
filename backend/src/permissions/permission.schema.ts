import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PermissionDocument = Permission & Document;

@Schema({
  timestamps: true,
  collection: 'permissions',
})
export class Permission {
  @Prop({ type: Types.ObjectId, ref: 'Role', required: true })
  roleId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Route', required: true })
  routeId: Types.ObjectId;

  @Prop({ required: true })
  add: boolean;

  @Prop({ required: true })
  view: boolean;

  @Prop({ required: true })
  edit: boolean;

  @Prop({ required: true })
  delete: boolean;

  @Prop({ required: true, default: true })
  status: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy: Types.ObjectId;
}

export const PermissionSchema = SchemaFactory.createForClass(Permission);

