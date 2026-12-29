import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bid, BidDocument, BidStatus, MarketType } from '../bids/bid.schema';
import { AmountService } from '../common/firebase/amount.service';
import { BalanceLedger, BalanceLedgerDocument, TransactionType } from '../users/balance-ledger.schema';
import { CreateStarlineMarketResultDto } from './dto/create-starline-market-result.dto';
import { UpdateStarlineMarketResultDto } from './dto/update-starline-market-result.dto';
import { StarlineMarketResult, StarlineMarketResultDocument } from './starline-market-result.schema';
import { StarlineWinnerCalculatorService } from './starline-winner-calculator.service';

@Injectable()
export class StarlineMarketResultService {
  constructor(
    @InjectModel(StarlineMarketResult.name)
    private starlineMarketResultModel: Model<StarlineMarketResultDocument>,
    @InjectModel(Bid.name) private bidModel: Model<BidDocument>,
    @InjectModel(BalanceLedger.name) private balanceLedgerModel: Model<BalanceLedgerDocument>,
    private starlineWinnerCalculatorService: StarlineWinnerCalculatorService,
    private amountService: AmountService,
  ) {}

  async create(
    createStarlineMarketResultDto: CreateStarlineMarketResultDto,
    createdBy: string,
  ): Promise<StarlineMarketResultDocument> {
    const { date, marketsId, percentage, pana, digit } = createStarlineMarketResultDto;

    // Convert date string to Date object
    const resultDate = new Date(date);

    // Check if result already exists for this market and date
    const startOfDay = new Date(resultDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(resultDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingResult = await this.starlineMarketResultModel
      .findOne({
        marketsId: new Types.ObjectId(marketsId),
        date: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      })
      .exec();

    if (existingResult) {
      // Update existing result
      return this.update(existingResult._id.toString(), createStarlineMarketResultDto, createdBy);
    }

    // Create new result
    const marketResult = new this.starlineMarketResultModel({
      date: resultDate,
      marketsId: new Types.ObjectId(marketsId),
      percentage,
      openPana: percentage === 'no' ? pana : null,
      openDigit: percentage === 'no' ? digit : null,
      createdBy: new Types.ObjectId(createdBy),
    });

    const saved = await marketResult.save();
    // Update starline bids (won/lost, winAmount) after result
    try {
      await this.starlineWinnerCalculatorService.updateBidsAfterResult(saved);
    } catch (err) {
      console.error('Starline winner calculator after create:', err);
    }
    return saved;
  }

  async findAll(filters: any = {}, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const query: any = {};

    if (filters.marketsId) {
      query.marketsId = new Types.ObjectId(filters.marketsId);
    }

    if (filters.date) {
      const filterDate = new Date(filters.date);
      const startOfDay = new Date(filterDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(filterDate);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const [data, total] = await Promise.all([
      this.starlineMarketResultModel
        .find(query)
        .populate({
          path: 'marketsId',
          select: 'name openTime',
        })
        .populate({
          path: 'createdBy',
          select: 'name email',
        })
        .populate({
          path: 'updatedBy',
          select: 'name email',
        })
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.starlineMarketResultModel.countDocuments(query),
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

  async findOne(id: string): Promise<StarlineMarketResultDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline market result ID');
    }

    const result = await this.starlineMarketResultModel
      .findById(id)
      .populate({
        path: 'marketsId',
        select: 'name openTime',
      })
      .populate({
        path: 'createdBy',
        select: 'name email',
      })
      .populate({
        path: 'updatedBy',
        select: 'name email',
      })
      .exec();

    if (!result) {
      throw new NotFoundException('Starline market result not found');
    }

    return result;
  }

  async update(
    id: string,
    updateStarlineMarketResultDto: UpdateStarlineMarketResultDto,
    updatedBy: string,
  ): Promise<StarlineMarketResultDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline market result ID');
    }

    const { percentage, pana, digit } = updateStarlineMarketResultDto;

    const updateData: any = {
      updatedBy: new Types.ObjectId(updatedBy),
    };

    if (percentage !== undefined) {
      updateData.percentage = percentage;
    }

    if (percentage === 'no' && pana !== undefined && digit !== undefined) {
      updateData.openPana = pana;
      updateData.openDigit = digit;
    } else if (percentage === 'yes') {
      updateData.openPana = null;
      updateData.openDigit = null;
    }

    const updatedResult = await this.starlineMarketResultModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate({
        path: 'marketsId',
        select: 'name openTime',
      })
      .populate({
        path: 'createdBy',
        select: 'name email',
      })
      .populate({
        path: 'updatedBy',
        select: 'name email',
      })
      .exec();

    if (!updatedResult) {
      throw new NotFoundException('Starline market result not found');
    }

    // Update starline bids (won/lost, winAmount) after result update
    try {
      await this.starlineWinnerCalculatorService.updateBidsAfterResult(updatedResult);
    } catch (err) {
      console.error('Starline winner calculator after update:', err);
    }

    return updatedResult;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid starline market result ID');
    }

    const result = await this.starlineMarketResultModel.findById(id).exec();
    if (!result) {
      throw new NotFoundException('Starline market result not found');
    }

    const startOfDay = new Date(result.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(result.date);
    endOfDay.setHours(23, 59, 59, 999);

    const relatedBids = await this.bidModel
      .find({
        starlineMarketId: result.marketsId,
        createdAt: { $gte: startOfDay, $lte: endOfDay },
        status: { $in: [BidStatus.WON, BidStatus.LOST] },
        $or: [
          { marketType: MarketType.STARLINE },
          { marketType: { $exists: false } },
        ],
      })
      .exec();

    if (relatedBids.length > 0) {
      const userWinTotals = new Map<string, number>();
      for (const bid of relatedBids) {
        if (bid.status !== BidStatus.WON || !bid.winAmount) {
          continue;
        }
        const userId = bid.userId.toString();
        userWinTotals.set(userId, (userWinTotals.get(userId) || 0) + bid.winAmount);
      }

      for (const [userId, totalWin] of userWinTotals.entries()) {
        const currentBalance = await this.amountService.getBalance(userId);
        if (currentBalance < totalWin) {
          throw new BadRequestException(
            `Cannot revert result because user balance is lower than winning amount for user ${userId}`,
          );
        }
      }

      for (const bid of relatedBids) {
        if (bid.status === BidStatus.WON && bid.winAmount > 0) {
          const userId = bid.userId.toString();
          const deductedBalance = await this.amountService.deductBalance(userId, bid.winAmount);
          const ledgerEntry = new this.balanceLedgerModel({
            userId: bid.userId,
            particulars: TransactionType.WIN_AMOUNT,
            debit: bid.winAmount,
            credit: 0,
            balance: deductedBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Starline result revert - winning reversed for bid ${bid._id.toString()}`,
          });
          await ledgerEntry.save();
        }

        bid.status = BidStatus.PENDING;
        bid.winAmount = 0;
        await bid.save();
      }
    }

    await this.starlineMarketResultModel.findByIdAndDelete(id).exec();
  }

  async findLatestByMarketIds(marketIds: Types.ObjectId[]): Promise<Map<string, StarlineMarketResultDocument>> {
    if (!marketIds || marketIds.length === 0) {
      return new Map();
    }

    // Get current date range (today)
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    // Get the latest market result for each market using aggregation
    const latestResults = await this.starlineMarketResultModel
      .aggregate([
        {
          $match: {
            marketsId: { $in: marketIds },
            date: { $gte: startOfDay, $lte: endOfDay },
          },
        },
        {
          $sort: { date: -1, createdAt: -1 },
        },
        {
          $group: {
            _id: '$marketsId',
            latestResultId: { $first: '$_id' },
          },
        },
      ])
      .exec();

    // Extract all result IDs
    const resultIds = latestResults.map((item) => item.latestResultId);

    if (resultIds.length === 0) {
      return new Map();
    }

    // Fetch all results in a single query
    const results = await this.starlineMarketResultModel
      .find({
        _id: { $in: resultIds },
      })
      .populate({
        path: 'marketsId',
        select: 'name',
      })
      .exec();

    // Create a map of marketId -> result
    const resultMap = new Map<string, StarlineMarketResultDocument>();
    for (const item of latestResults) {
      const marketId = item._id.toString();
      const result = results.find(
        (r) => r._id.toString() === item.latestResultId.toString()
      );
      if (result) {
        resultMap.set(marketId, result);
      }
    }

    return resultMap;
  }
}
