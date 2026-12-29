import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

const ENCRYPTION_ALGORITHM = 'aes-256-cbc';

function getEncryptionKey(): Buffer {
  return crypto.createHash('sha256').update(process.env.PASSWORD_ENCRYPTION_KEY || 'rupa999-fallback-key').digest();
}

// Reversibly encrypts a plaintext password so it can later be viewed by an admin.
// This is separate from the one-way bcrypt hash used for login.
export function encryptPassword(plainPassword: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainPassword, 'utf8'), cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptPassword(encryptedPassword: string): string {
  const [ivHex, encryptedHex] = encryptedPassword.split(':');
  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, getEncryptionKey(), Buffer.from(ivHex, 'hex'));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(encryptedHex, 'hex')), decipher.final()]);
  return decrypted.toString('utf8');
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Schema({
  timestamps: true,
})
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  number: string;

  @Prop({ required: true })
  whatsappNumber: string;

  @Prop({ required: true })
  password: string;

  @Prop({ select: false })
  encryptedPassword?: string;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ default: 'user', enum: ['user'] })
  role: string;

  @Prop({
    type: String,
    enum: Object.values(UserStatus),
    default: UserStatus.ACTIVE,
    index: true,
  })
  status: UserStatus;

  @Prop({ default: false, index: true })
  isDeleted: boolean;

  @Prop({ type: Date, default: null, index: true })
  lastLoginAt?: Date;

  @Prop({ type: Date, default: null, index: true })
  inactiveAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  this.encryptedPassword = encryptPassword(this.password);
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

