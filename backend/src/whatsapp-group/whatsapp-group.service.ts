import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateWhatsappGroupDto } from './dto/create-whatsapp-group.dto';
import { WhatsappGroup, WhatsappGroupDocument } from './whatsapp-group.schema';

@Injectable()
export class WhatsappGroupService {
  constructor(
    @InjectModel(WhatsappGroup.name)
    private whatsappGroupModel: Model<WhatsappGroupDocument>,
  ) {}

  /**
   * Get the single WhatsApp group record, creating an empty default the first
   * time so the app always gets a predictable shape back.
   */
  async get(): Promise<WhatsappGroupDocument> {
    let whatsappGroup = await this.whatsappGroupModel.findOne().exec();

    if (!whatsappGroup) {
      whatsappGroup = new this.whatsappGroupModel({
        groupLink: '',
        groupEnable: 'Enable',
      });
      whatsappGroup = await whatsappGroup.save();
    }

    return whatsappGroup;
  }

  /**
   * Create or update the single WhatsApp group record.
   */
  async createOrUpdate(
    createWhatsappGroupDto: CreateWhatsappGroupDto,
    updatedBy?: string,
  ): Promise<WhatsappGroupDocument> {
    const whatsappGroup = await this.whatsappGroupModel.findOne().exec();

    if (whatsappGroup) {
      Object.assign(whatsappGroup, createWhatsappGroupDto);
      if (updatedBy) {
        whatsappGroup.updatedBy = updatedBy as any;
      }
      return whatsappGroup.save();
    }

    const newWhatsappGroup = new this.whatsappGroupModel({
      ...createWhatsappGroupDto,
      updatedBy: updatedBy ? updatedBy : null,
    });
    return newWhatsappGroup.save();
  }
}
