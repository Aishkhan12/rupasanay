import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { Faq, FaqDocument } from './faq.schema';

@Injectable()
export class FaqService {
  constructor(
    @InjectModel(Faq.name) private faqModel: Model<FaqDocument>,
  ) {}

  async create(createFaqDto: CreateFaqDto, createdBy: string): Promise<FaqDocument> {
    const faq = new this.faqModel({
      ...createFaqDto,
      createdBy: createdBy as any,
      isActive: createFaqDto.isActive ?? true,
    });
    return faq.save();
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    isActive?: boolean,
  ): Promise<{ data: FaqDocument[]; pagination: any }> {
    const query: any = {};
    
    if (isActive !== undefined) {
      query.isActive = isActive;
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.faqModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'name email')
        .populate('updatedBy', 'name email')
        .exec(),
      this.faqModel.countDocuments(query).exec(),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<FaqDocument> {
    const faq = await this.faqModel
      .findById(id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .exec();

    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    return faq;
  }

  async update(id: string, updateFaqDto: UpdateFaqDto, updatedBy: string): Promise<FaqDocument> {
    const faq = await this.faqModel.findById(id).exec();

    if (!faq) {
      throw new NotFoundException('FAQ not found');
    }

    Object.assign(faq, updateFaqDto);
    faq.updatedBy = updatedBy as any;
    return faq.save();
  }

  async remove(id: string): Promise<void> {
    const result = await this.faqModel.findByIdAndDelete(id).exec();

    if (!result) {
      throw new NotFoundException('FAQ not found');
    }
  }
}

