import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BulkUpdateStarlineGameTypeRatesDto } from './dto/bulk-update-starline-game-type-rates.dto';
import { CreateStarlineGameTypeRateDto } from './dto/create-starline-game-type-rate.dto';
import { UpdateStarlineGameTypeRateDto } from './dto/update-starline-game-type-rate.dto';
import {
  StarlineGameTypeRate,
  StarlineGameTypeRateDocument,
} from './starline-game-type-rate.schema';

@Injectable()
export class StarlineGameTypeRateService {
  constructor(
    @InjectModel(StarlineGameTypeRate.name)
    private starlineGameTypeRateModel: Model<StarlineGameTypeRateDocument>,
  ) {}

  async create(
    createStarlineGameTypeRateDto: CreateStarlineGameTypeRateDto,
    createdBy: string,
  ): Promise<StarlineGameTypeRateDocument> {
    const existingRate = await this.starlineGameTypeRateModel.findOne({
      name: createStarlineGameTypeRateDto.name,
    });

    if (existingRate) {
      throw new BadRequestException(
        `Starline game type rate with name "${createStarlineGameTypeRateDto.name}" already exists`,
      );
    }

    const starlineGameTypeRate = new this.starlineGameTypeRateModel({
      ...createStarlineGameTypeRateDto,
      createdBy: new Types.ObjectId(createdBy),
    });

    return starlineGameTypeRate.save();
  }

  async findAll(): Promise<StarlineGameTypeRateDocument[]> {
    return this.starlineGameTypeRateModel
      .find()
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: 1 })
      .exec();
  }

  async findOne(id: string): Promise<StarlineGameTypeRateDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline game type rate ID');
    }

    const starlineGameTypeRate = await this.starlineGameTypeRateModel
      .findById(id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .exec();

    if (!starlineGameTypeRate) {
      throw new NotFoundException('Starline game type rate not found');
    }

    return starlineGameTypeRate;
  }

  async findByName(
    gameType: string,
    type: string,
  ): Promise<StarlineGameTypeRateDocument | null> {
    return this.starlineGameTypeRateModel
      .findOne({ gameType, type })
      .exec();
  }

  async update(
    id: string,
    updateStarlineGameTypeRateDto: UpdateStarlineGameTypeRateDto,
    updatedBy: string,
  ): Promise<StarlineGameTypeRateDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline game type rate ID');
    }

    const starlineGameTypeRate =
      await this.starlineGameTypeRateModel.findById(id).exec();
    if (!starlineGameTypeRate) {
      throw new NotFoundException('Starline game type rate not found');
    }

    if (
      updateStarlineGameTypeRateDto.name &&
      updateStarlineGameTypeRateDto.name !== starlineGameTypeRate.name
    ) {
      const existingRate = await this.starlineGameTypeRateModel.findOne({
        name: updateStarlineGameTypeRateDto.name,
        _id: { $ne: id },
      });

      if (existingRate) {
        throw new BadRequestException(
          `Starline game type rate with name "${updateStarlineGameTypeRateDto.name}" already exists`,
        );
      }
    }

    const updatedRate = await this.starlineGameTypeRateModel
      .findByIdAndUpdate(
        id,
        {
          ...updateStarlineGameTypeRateDto,
          updatedBy: new Types.ObjectId(updatedBy),
        },
        { new: true },
      )
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .exec();

    return updatedRate;
  }

  async bulkUpdate(
    bulkUpdateDto: BulkUpdateStarlineGameTypeRatesDto,
    updatedBy: string,
  ): Promise<StarlineGameTypeRateDocument[]> {
    const updatedRates: StarlineGameTypeRateDocument[] = [];

    for (const rateDto of bulkUpdateDto.rates) {
      let existingRate = await this.starlineGameTypeRateModel
        .findOne({ name: rateDto.name })
        .exec();

      if (existingRate) {
        existingRate = await this.starlineGameTypeRateModel
          .findByIdAndUpdate(
            existingRate._id,
            {
              multiplyBy: rateDto.multiplyBy,
              gameType: rateDto.gameType,
              type: rateDto.type,
              updatedBy: new Types.ObjectId(updatedBy),
            },
            { new: true },
          )
          .populate('createdBy', 'name email')
          .populate('updatedBy', 'name email')
          .exec();
        updatedRates.push(existingRate);
      } else {
        const newRate = new this.starlineGameTypeRateModel({
          name: rateDto.name,
          type: rateDto.type,
          gameType: rateDto.gameType,
          multiplyBy: rateDto.multiplyBy,
          createdBy: new Types.ObjectId(updatedBy),
        });
        const savedRate = await newRate.save();
        await savedRate.populate('createdBy', 'name email');
        updatedRates.push(savedRate);
      }
    }

    return updatedRates;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline game type rate ID');
    }

    const starlineGameTypeRate =
      await this.starlineGameTypeRateModel.findByIdAndDelete(id).exec();
    if (!starlineGameTypeRate) {
      throw new NotFoundException('Starline game type rate not found');
    }
  }
}
