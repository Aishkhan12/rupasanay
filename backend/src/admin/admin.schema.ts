import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import * as bcrypt from 'bcryptjs';

export type AdminDocument = Admin & Document;

@Schema({
  timestamps: true,
})
export class Admin {
  @Prop({ required: true })
  name: string;

  @Prop({ required: false, unique: true, sparse: true })
  mobile?: number;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ type: Types.ObjectId, ref: 'Role', required: false, index: true, default: null })
  roleId?: Types.ObjectId;

  @Prop({ required: true, default: false, index: true })
  isSuperAdmin: boolean;

  @Prop({ required: true, default: true, index: true })
  status: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Admin', required: false, default: null, index: true })
  createdBy?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Admin', default: null })
  updatedBy?: Types.ObjectId;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);

// Hash password before saving
AdminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
