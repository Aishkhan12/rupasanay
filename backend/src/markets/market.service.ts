import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateMarketDto } from './dto/create-market.dto';
import { UpdateMarketDto } from './dto/update-market.dto';
import { MarketResultService } from './market-result.service';
import { sortMarketsByTime, toIstMinutesOfDay } from '../common/market-time-sort';
import { DisableGame, HideOpen, Market, MarketDocument } from './market.schema';

@Injectable()
export class MarketService {
  constructor(
    @InjectModel(Market.name) private marketModel: Model<MarketDocument>,
    private marketResultService: MarketResultService,
  ) { }

  async create(createMarketDto: CreateMarketDto, createdBy: string): Promise<MarketDocument> {
    // Check if market with same name exists (case-insensitive)
    const nameRegex = new RegExp(`^${createMarketDto.name}$`, 'i');
    const existingMarket = await this.marketModel.findOne({
      name: { $regex: nameRegex },
    });

    if (existingMarket) {
      throw new ConflictException('Market with this name already exists');
    }

    const market = new this.marketModel({
      ...createMarketDto,
      createdBy: new Types.ObjectId(createdBy),
      disableGame: createMarketDto.disableGame || 'no',
      hideOpen: createMarketDto.hideOpen || 'disable',
    });

    return market.save();
  }

  async findAll(): Promise<MarketDocument[]> {
    return this.marketModel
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

  async findOne(id: string): Promise<MarketDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid market ID');
    }

    const market = await this.marketModel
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
      throw new NotFoundException('Market not found');
    }

    return market;
  }

  async update(id: string, updateMarketDto: UpdateMarketDto, updatedBy: string): Promise<MarketDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid market ID');
    }

    const currentMarket = await this.marketModel.findById(id).exec();
    if (!currentMarket) {
      throw new NotFoundException('Market not found');
    }

    // Check if market with same name exists (excluding current market)
    if (updateMarketDto.name) {
      const nameRegex = new RegExp(`^${updateMarketDto.name}$`, 'i');
      const marketCheck = await this.marketModel.findOne({
        name: { $regex: nameRegex },
        _id: { $ne: id },
      });

      if (marketCheck) {
        throw new ConflictException('Market with this name already exists');
      }
    }

    const updatedMarket = await this.marketModel
      .findByIdAndUpdate(
        id,
        {
          ...updateMarketDto,
          updatedBy: new Types.ObjectId(updatedBy),
        },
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
      throw new BadRequestException('Invalid market ID');
    }

    const market = await this.marketModel.findByIdAndDelete(id).exec();
    if (!market) {
      throw new NotFoundException('Market not found');
    }
  }

  async findAllForMobile(page: number = 1, limit: number = 10): Promise<{ data: any[]; pagination: any }> {
    const skip = (page - 1) * limit;
    // Hide = Yes (hideOpen: enable) → market is not returned to website/app users.
    // Disable = Yes is still returned so the UI can show it as closed/unplayable.
    const filteredMarkets = await this.marketModel
      .find({ hideOpen: { $ne: HideOpen.ENABLE } })
      .select('name openTime closeTime activeDays disableGame hideOpen')
      .sort({ createdAt: -1 })
      .exec();

    // Get market IDs
    const marketIds = filteredMarkets.map((market) => market._id);

    // Get latest market results for all markets
    const latestResultsMap = await this.marketResultService.findLatestByMarketIds(marketIds);

    // Combine markets with their latest results
    const marketsWithResults = filteredMarkets.map((market) => {
      const marketObj = market.toObject();
      const marketId = market._id.toString();
      const latestResult = latestResultsMap.get(marketId);

      let marketResult = null;
      if (latestResult) {
        marketResult = {
          _id: latestResult._id.toString(),
          market: latestResult.marketsId,
          session: latestResult.session,
          resultDate: latestResult.date.toISOString(),
          result: latestResult.closeDigit == null
            ? `${latestResult.openPana}-${latestResult.openDigit}*-***`
            : `${latestResult.openPana}-${latestResult.openDigit}${latestResult.closeDigit}-${latestResult.closePana}`,
          openPana: latestResult.openPana,
          openDigit: latestResult.openDigit,
          closePana: latestResult.closePana,
          closeDigit: latestResult.closeDigit,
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

    // Running markets first in time order, closed/disabled markets at the end
    const sortedMarkets = sortMarketsByTime(
      marketsWithResults,
      (market) => toIstMinutesOfDay(market.openTime),
      (market, nowMinutes) => {
        if (market.disableGame === DisableGame.YES) return false;
        const closeMinutes = toIstMinutesOfDay(market.closeTime);
        return closeMinutes === null || nowMinutes <= closeMinutes;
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

  // Helper method to convert time string (HH:MM) to minutes
  private timeToMinutes(timeString: string): number {
    if (!timeString) return 0;

    // Handle formats like "09:00", "9:00", "09:00 AM", etc.
    const time = timeString.trim().toUpperCase();
    let hours = 0;
    let minutes = 0;

    // Check if it's in 12-hour format with AM/PM
    if (time.includes('AM') || time.includes('PM')) {
      const parts = time.replace(/AM|PM/gi, '').trim().split(':');
      hours = parseInt(parts[0], 10) || 0;
      minutes = parseInt(parts[1], 10) || 0;

      if (time.includes('PM') && hours !== 12) {
        hours += 12;
      } else if (time.includes('AM') && hours === 12) {
        hours = 0;
      }
    } else {
      // 24-hour format
      const parts = time.split(':');
      hours = parseInt(parts[0], 10) || 0;
      minutes = parseInt(parts[1], 10) || 0;
    }

    return hours * 60 + minutes;
  }

  // Helper method to get current time in minutes
  private getCurrentTimeInMinutes(date: Date): number {
    return date.getHours() * 60 + date.getMinutes();
  }

  async findAllForAdmin(page: number = 1, limit: number = 10): Promise<{ data: MarketDocument[]; pagination: any }> {
    const skip = (page - 1) * limit;
    // For admin: return all markets with full details including creator info
    const [markets, total] = await Promise.all([
      this.marketModel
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
      this.marketModel.countDocuments(),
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

  async getMarketList(): Promise<Array<{ id: string; name: string; startTime: string; closeTime: string }>> {
    const markets = await this.marketModel
      .find({ hideOpen: { $ne: HideOpen.ENABLE } })
      .select('_id name openTime closeTime')
      .sort({ createdAt: -1 })
      .exec();

    return markets.map((market) => ({
      id: market._id.toString(),
      name: market.name,
      startTime: market.openTime,
      closeTime: market.closeTime,
    }));
  }
}

