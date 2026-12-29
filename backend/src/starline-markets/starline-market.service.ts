import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateStarlineMarketDto } from './dto/create-starline-market.dto';
import { UpdateStarlineMarketDto } from './dto/update-starline-market.dto';
import { sortMarketsByTime, toIstMinutesOfDay } from '../common/market-time-sort';
import { DisableGame, StarlineMarket, StarlineMarketDocument } from './starline-market.schema';
import { StarlineMarketResultService } from './starline-market-result.service';

@Injectable()
export class StarlineMarketService {
  constructor(
    @InjectModel(StarlineMarket.name) private starlineMarketModel: Model<StarlineMarketDocument>,
    private starlineMarketResultService: StarlineMarketResultService,
  ) {}

  async create(createStarlineMarketDto: CreateStarlineMarketDto, createdBy: string): Promise<StarlineMarketDocument> {
    // Check if market with same name exists (case-insensitive)
    const nameRegex = new RegExp(`^${createStarlineMarketDto.name}$`, 'i');
    const existingMarket = await this.starlineMarketModel.findOne({
      name: { $regex: nameRegex },
    });

    if (existingMarket) {
      throw new ConflictException('Starline market with this name already exists');
    }

    // Ensure openTime is converted to Date
    let openTimeDate: Date | undefined;
    if (createStarlineMarketDto.openTime) {
      openTimeDate = new Date(createStarlineMarketDto.openTime);
      if (isNaN(openTimeDate.getTime())) {
        throw new BadRequestException('Invalid openTime date format');
      }
    }

    const market = new this.starlineMarketModel({
      ...createStarlineMarketDto,
      openTime: openTimeDate,
      createdBy: new Types.ObjectId(createdBy),
      disableGame: createStarlineMarketDto.disableGame || 'no',
      autoResultOpen: createStarlineMarketDto.autoResultOpen || 'disable',
    });

    return market.save();
  }

  async findAll(): Promise<StarlineMarketDocument[]> {
    return this.starlineMarketModel
      .find()
      .populate({
        path: 'createdBy',
        select: 'name email',
      })
      .populate({
        path: 'updatedBy',
        select: 'name email',
      })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findAllIds(): Promise<Types.ObjectId[]> {
    const markets = await this.starlineMarketModel.find({}).select('_id').lean().exec();
    return markets.map((m) => m._id as Types.ObjectId);
  }

  async findOne(id: string): Promise<StarlineMarketDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline market ID');
    }

    const market = await this.starlineMarketModel
      .findById(id)
      .populate({
        path: 'createdBy',
        select: 'name email',
      })
      .populate({
        path: 'updatedBy',
        select: 'name email',
      })
      .exec();

    if (!market) {
      throw new NotFoundException('Starline market not found');
    }

    return market;
  }

  async update(
    id: string,
    updateStarlineMarketDto: UpdateStarlineMarketDto,
    updatedBy: string,
  ): Promise<StarlineMarketDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline market ID');
    }

    const currentMarket = await this.starlineMarketModel.findById(id).exec();
    if (!currentMarket) {
      throw new NotFoundException('Starline market not found');
    }

    // Check if market with same name exists (excluding current market)
    if (updateStarlineMarketDto.name) {
      const nameRegex = new RegExp(`^${updateStarlineMarketDto.name}$`, 'i');
      const marketCheck = await this.starlineMarketModel.findOne({
        name: { $regex: nameRegex },
        _id: { $ne: id },
      });

      if (marketCheck) {
        throw new ConflictException('Starline market with this name already exists');
      }
    }

    const updateData: any = {
      ...updateStarlineMarketDto,
      updatedBy: new Types.ObjectId(updatedBy),
    };

    // Convert openTime to Date if provided
    if (updateStarlineMarketDto.openTime) {
      const openTimeDate = new Date(updateStarlineMarketDto.openTime);
      if (isNaN(openTimeDate.getTime())) {
        throw new BadRequestException('Invalid openTime date format');
      }
      updateData.openTime = openTimeDate;
    }

    const updatedMarket = await this.starlineMarketModel
      .findByIdAndUpdate(
        id,
        updateData,
        { new: true },
      )
      .populate({
        path: 'createdBy',
        select: 'name email',
      })
      .populate({
        path: 'updatedBy',
        select: 'name email',
      })
      .exec();

    return updatedMarket;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline market ID');
    }

    const market = await this.starlineMarketModel.findByIdAndDelete(id).exec();
    if (!market) {
      throw new NotFoundException('Starline market not found');
    }
  }

  async findAllForAdmin(
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: StarlineMarketDocument[]; pagination: any }> {
    const skip = (page - 1) * limit;
    const [markets, total] = await Promise.all([
      this.starlineMarketModel
        .find()
        .populate({
          path: 'createdBy',
          select: 'name email',
        })
        .populate({
          path: 'updatedBy',
          select: 'name email',
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.starlineMarketModel.countDocuments(),
    ]);

    return {
      data: markets,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findAllForMobile(page: number = 1, limit: number = 10): Promise<{ data: any[]; pagination: any }> {
    const skip = (page - 1) * limit;
    // Get all starline markets
    const allMarkets = await this.starlineMarketModel
      .find()
      .select('name openTime disableGame autoResultOpen')
      .sort({ createdAt: -1 })
      .exec();

    // Get market IDs
    const marketIds = allMarkets.map((market) => market._id);

    // Get latest market results for all markets
    const latestResultsMap = await this.starlineMarketResultService.findLatestByMarketIds(marketIds);

    // Combine markets with their latest results
    const marketsWithResults = allMarkets.map((market) => {
      const marketObj = market.toObject();
      const marketId = market._id.toString();
      const latestResult = latestResultsMap.get(marketId);

      let marketResult = null;
      if (latestResult) {
        marketResult = {
          _id: latestResult._id.toString(),
          market: latestResult.marketsId,
          resultDate: latestResult.date.toISOString(),
          result: latestResult.percentage === 'yes'
            ? '***'
            : `${latestResult.openPana}-${latestResult.openDigit}`,
          openPana: latestResult.openPana,
          openDigit: latestResult.openDigit,
          percentage: latestResult.percentage,
          createdAt: latestResult.createdAt?.toISOString(),
          updatedAt: latestResult.updatedAt?.toISOString(),
        };
      }

      return {
        ...marketObj,
        latestMarketResult: marketResult,
      };
    });

    // Running markets first in time order, closed/disabled markets at the end.
    // Starline is open until its openTime (result time).
    const sortedMarkets = sortMarketsByTime(
      marketsWithResults,
      (market) => toIstMinutesOfDay(market.openTime),
      (market, nowMinutes) => {
        if (market.disableGame === DisableGame.YES) return false;
        const openMinutes = toIstMinutesOfDay(market.openTime);
        return openMinutes === null || nowMinutes < openMinutes;
      },
    );

    // Apply pagination
    const total = sortedMarkets.length;
    const paginatedData = sortedMarkets.slice(skip, skip + limit);

    return {
      data: paginatedData,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
