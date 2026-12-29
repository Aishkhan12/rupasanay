import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HelpSupport, HelpSupportDocument } from './help-support.schema';
import { CreateHelpSupportDto } from './dto/create-help-support.dto';

@Injectable()
export class HelpSupportService {
  constructor(
    @InjectModel(HelpSupport.name) private helpSupportModel: Model<HelpSupportDocument>,
  ) {}

  /**
   * Get the single Help and Support record
   * Since only one record should exist, we get the first one or create a default one
   */
  async get(): Promise<HelpSupportDocument> {
    let helpSupport = await this.helpSupportModel.findOne().exec();
    
    // If no record exists, create a default one
    if (!helpSupport) {
      helpSupport = new this.helpSupportModel({
        supportNumber: '+91 9827690565',
        telegramLink: 'https://t.me/Ridhigame',
        whatsappEnable: 'Enable',
        maintainanceModeEnable: 'Disable',
        supportTime: '10:00 AM - 10:00 PM',
        whatsappNumber: '9827690565',
        telegramEnable: 'Enable',
      });
      helpSupport = await helpSupport.save();
    }
    
    return helpSupport;
  }

  /**
   * Create or update the single Help and Support record
   * Uses upsert pattern - if record exists, update it; otherwise create new one
   */
  async createOrUpdate(
    createHelpSupportDto: CreateHelpSupportDto,
    updatedBy?: string,
  ): Promise<HelpSupportDocument> {
    // Find existing record
    let helpSupport = await this.helpSupportModel.findOne().exec();

    if (helpSupport) {
      // Update existing record
      Object.assign(helpSupport, createHelpSupportDto);
      if (updatedBy) {
        helpSupport.updatedBy = updatedBy as any;
      }
      return helpSupport.save();
    } else {
      // Create new record
      const newHelpSupport = new this.helpSupportModel({
        ...createHelpSupportDto,
        updatedBy: updatedBy ? updatedBy : null,
      });
      return newHelpSupport.save();
    }
  }
}

