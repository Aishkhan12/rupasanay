import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FcmToken, FcmTokenDocument } from './fcm-token.schema';

@Injectable()
export class FcmTokenService {
  constructor(
    @InjectModel(FcmToken.name)
    private fcmTokenModel: Model<FcmTokenDocument>,
  ) { }

  async createOrUpdate(data: { userId: string; token: string }): Promise<FcmTokenDocument> {
    const { userId, token } = data;

    // Check if the same token already exists for this user
    const existingToken = await this.fcmTokenModel.findOne({
      userId,
      token,
    }).exec();

    if (existingToken) {
      // Token already exists, return it
      return existingToken;
    }

    // If user has other tokens, delete them first (since token is unique)
    await this.fcmTokenModel.deleteMany({ userId }).exec();

    // Create new token
    const fcmToken = new this.fcmTokenModel({
      userId,
      token,
    });

    return fcmToken.save();
  }

  async findByUserId(userId: string): Promise<FcmTokenDocument[]> {
    return this.fcmTokenModel.find({ userId }).exec();
  }

  async findByToken(token: string): Promise<FcmTokenDocument | null> {
    return this.fcmTokenModel.findOne({ token }).populate('userId', 'name number').exec();
  }

  async remove(userId: string, token: string): Promise<void> {
    const result = await this.fcmTokenModel.deleteOne({ userId, token }).exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('FCM token not found');
    }
  }

  async removeAllByUserId(userId: string): Promise<void> {
    await this.fcmTokenModel.deleteMany({ userId }).exec();
  }

  async findAllTokens(): Promise<FcmTokenDocument[]> {
    return this.fcmTokenModel.find().exec();
  }
}

