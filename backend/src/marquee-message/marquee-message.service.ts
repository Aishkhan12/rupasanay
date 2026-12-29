import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateMarqueeMessageDto } from './dto/create-marquee-message.dto';
import { MarqueeMessage, MarqueeMessageDocument } from './marquee-message.schema';

@Injectable()
export class MarqueeMessageService {
  constructor(
    @InjectModel(MarqueeMessage.name) private marqueeMessageModel: Model<MarqueeMessageDocument>,
  ) {}

  /**
   * Get the single marquee message record.
   * Since only one record should exist, we get the first one or create a default one.
   */
  async get(): Promise<MarqueeMessageDocument> {
    let marqueeMessage = await this.marqueeMessageModel.findOne().exec();

    if (!marqueeMessage) {
      marqueeMessage = new this.marqueeMessageModel({
        message: 'Welcome to RUPA999....',
        fontColor: '#000000',
      });
      marqueeMessage = await marqueeMessage.save();
    }

    return marqueeMessage;
  }

  /**
   * Create or update the single marquee message record.
   * Uses upsert pattern - if a record exists, update it; otherwise create a new one.
   */
  async createOrUpdate(
    createMarqueeMessageDto: CreateMarqueeMessageDto,
    updatedBy?: string,
  ): Promise<MarqueeMessageDocument> {
    let marqueeMessage = await this.marqueeMessageModel.findOne().exec();

    if (marqueeMessage) {
      Object.assign(marqueeMessage, createMarqueeMessageDto);
      if (updatedBy) {
        marqueeMessage.updatedBy = updatedBy as any;
      }
      return marqueeMessage.save();
    }

    const newMarqueeMessage = new this.marqueeMessageModel({
      ...createMarqueeMessageDto,
      updatedBy: updatedBy || null,
    });
    return newMarqueeMessage.save();
  }
}
