import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BulkUpdateGameTypeRatesDto } from './dto/bulk-update-game-type-rates.dto';
import { CreateGameTypeRateDto } from './dto/create-game-type-rate.dto';
import { UpdateGameTypeRateDto } from './dto/update-game-type-rate.dto';
import { GameTypeRate, GameTypeRateDocument } from './game-type-rate.schema';

@Injectable()
export class GameTypeRateService {
  constructor(
    @InjectModel(GameTypeRate.name)
    private gameTypeRateModel: Model<GameTypeRateDocument>,
  ) { }

  async create(createGameTypeRateDto: CreateGameTypeRateDto, createdBy: string): Promise<GameTypeRateDocument> {
    // Check if game type rate with same name already exists
    const existingRate = await this.gameTypeRateModel.findOne({
      name: createGameTypeRateDto.name,
    });

    if (existingRate) {
      throw new BadRequestException(`Game type rate with name "${createGameTypeRateDto.name}" already exists`);
    }

    const gameTypeRate = new this.gameTypeRateModel({
      ...createGameTypeRateDto,
      createdBy: new Types.ObjectId(createdBy),
    });

    return gameTypeRate.save();
  }

  async findAll(): Promise<GameTypeRateDocument[]> {
    return this.gameTypeRateModel
      .find()
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: 1 })
      .exec();
  }

  async findOne(id: string): Promise<GameTypeRateDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid game type rate ID');
    }

    const gameTypeRate = await this.gameTypeRateModel
      .findById(id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .exec();

    if (!gameTypeRate) {
      throw new NotFoundException('Game type rate not found');
    }

    return gameTypeRate;
  }

  async findByName(gameType: string, type: string): Promise<GameTypeRateDocument | null> {
    return this.gameTypeRateModel.findOne({ gameType: gameType, type: type }).exec();
  }

  async update(id: string, updateGameTypeRateDto: UpdateGameTypeRateDto, updatedBy: string): Promise<GameTypeRateDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid game type rate ID');
    }

    const gameTypeRate = await this.gameTypeRateModel.findById(id).exec();
    if (!gameTypeRate) {
      throw new NotFoundException('Game type rate not found');
    }

    // If name is being updated, check for duplicates
    if (updateGameTypeRateDto.name && updateGameTypeRateDto.name !== gameTypeRate.name) {
      const existingRate = await this.gameTypeRateModel.findOne({
        name: updateGameTypeRateDto.name,
        _id: { $ne: id },
      });

      if (existingRate) {
        throw new BadRequestException(`Game type rate with name "${updateGameTypeRateDto.name}" already exists`);
      }
    }

    const updatedRate = await this.gameTypeRateModel
      .findByIdAndUpdate(
        id,
        {
          ...updateGameTypeRateDto,
          updatedBy: new Types.ObjectId(updatedBy),
        },
        { new: true },
      )
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .exec();

    return updatedRate;
  }

  async bulkUpdate(bulkUpdateDto: BulkUpdateGameTypeRatesDto, updatedBy: string): Promise<GameTypeRateDocument[]> {
    const updatedRates: GameTypeRateDocument[] = [];

    for (const rateDto of bulkUpdateDto.rates) {
      // Find existing rate by name
      let existingRate = await this.gameTypeRateModel.findOne({ name: rateDto.name });

      if (existingRate) {
        // Update existing rate
        existingRate = await this.gameTypeRateModel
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
        // Create new rate if it doesn't exist
        const newRate = new this.gameTypeRateModel({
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
      throw new BadRequestException('Invalid game type rate ID');
    }

    const gameTypeRate = await this.gameTypeRateModel.findByIdAndDelete(id).exec();
    if (!gameTypeRate) {
      throw new NotFoundException('Game type rate not found');
    }
  }
}

