import { BadRequestException, Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as XLSX from 'xlsx';
import { Bid, BidDocument, BidStatus, BidType, MarketType } from '../bids/bid.schema';
import { WinnerCalculatorService } from '../common/winnercalculator/winner-calculator.service';
import { AmountService } from '../common/firebase/amount.service';
import { NotificationService } from '../notifications/notification.service';
import { BalanceLedger, BalanceLedgerDocument, TransactionType } from '../users/balance-ledger.schema';
import { UpdateMarketResultDto } from './dto/update-market-result.dto';
import { MarketResult, MarketResultDocument, Percentage, Session } from './market-result.schema';

@Injectable()
export class MarketResultService {
  constructor(
    @InjectModel(MarketResult.name) private marketResultModel: Model<MarketResultDocument>,
    @InjectModel(Bid.name) private bidModel: Model<BidDocument>,
    @InjectModel(BalanceLedger.name) private balanceLedgerModel: Model<BalanceLedgerDocument>,
    @Inject(forwardRef(() => WinnerCalculatorService))
    private winnerCalculatorService: WinnerCalculatorService,
    @Inject(forwardRef(() => NotificationService))
    private notificationService: NotificationService,
    private amountService: AmountService,
  ) { }

  async create(createMarketResultDto: any, createdBy: string): Promise<MarketResultDocument> {
    const { date, marketsId, session, ...rest } = createMarketResultDto;

    // Convert date string to Date object
    const resultDate = new Date(date);
    const startOfDay = new Date(resultDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(resultDate);
    endOfDay.setHours(23, 59, 59, 999);

    let winnerResult: any;

    // Create new result
    const marketResult = new this.marketResultModel({
      date: resultDate,
      marketsId: new Types.ObjectId(marketsId),
      session,
      ...rest,
      createdBy: new Types.ObjectId(createdBy),
    });

    const savedResult = await marketResult.save();

    const formattedDate = resultDate instanceof Date
      ? `${resultDate.getFullYear()}-${String(resultDate.getMonth() + 1).padStart(2, '0')}-${String(resultDate.getDate()).padStart(2, '0')}`
      : resultDate;

    // Calculate winners for all game types
    try {
      winnerResult = await this.winnerCalculatorService.winnerOpenSingleDigitCalculator(
        savedResult.marketsId.toString(),
        formattedDate
      );
      console.log("winnerOpenSingleDigitResult", JSON.stringify(winnerResult, null, 2));
    } catch (error: any) {
      console.error("Error calculating open single digit winners:", error?.message || error);
      // Don't throw, continue with other calculations
    }

    try {
      const openPanaResult = await this.winnerCalculatorService.winnerOpenPanaCalculator(
        savedResult.marketsId.toString(),
        formattedDate
      );
      console.log("winnerOpenPanaResult", JSON.stringify(openPanaResult, null, 2));
    } catch (error: any) {
      console.error("Error calculating open pana winners:", error?.message || error);
      console.error("Error stack:", error?.stack);
      // Don't throw, continue with other calculations
    }

    // Send notification if session is OPEN
    if (session === Session.OPEN) {
      try {
        // Fetch market result with populated market name
        const resultWithMarket = await this.marketResultModel
          .findById(savedResult._id)
          .populate({
            path: 'marketsId',
            select: 'name',
          })
          .exec();

        if (resultWithMarket && resultWithMarket.marketsId) {
          const marketName = (resultWithMarket.marketsId as any).name || 'Market';
          const openPana = savedResult.openPana !== null && savedResult.openPana !== undefined
            ? savedResult.openPana.toString()
            : '***';
          const openDigit = savedResult.openDigit !== null && savedResult.openDigit !== undefined
            ? savedResult.openDigit.toString()
            : '*';

          // Format: {market-name} {open/close} {openPana_OpenDigit*_***}
          const notificationBody = `${marketName} ${session} ${openPana}-${openDigit}*-***`;

          // Send notification to all users asynchronously (don't block the response)
          this.notificationService.sendPushNotificationToAll(
            'Market Result',
            notificationBody,
            {
              type: 'market-result',
              marketId: savedResult.marketsId.toString(),
              session: session,
              date: formattedDate,
            }
          ).catch((error) => {
            console.error('Failed to send market result notification:', error);
          });
        }
      } catch (error: any) {
        console.error('Error sending market result notification:', error?.message || error);
        // Don't throw, continue with normal flow
      }
    }

    return this.marketResultModel
      .findById(savedResult._id)
      .exec();
  }

  async update(id: string, updateMarketResultDto: UpdateMarketResultDto, updatedBy: string): Promise<MarketResultDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid market result ID');
    }

    const currentResult = await this.marketResultModel.findById(id).exec();
    if (!currentResult) {
      throw new NotFoundException('Market result not found');
    }

    const updateData: any = {
      ...updateMarketResultDto,
      updatedBy: new Types.ObjectId(updatedBy),
    };

    if (updateMarketResultDto.date) {
      updateData.date = new Date(updateMarketResultDto.date);
    }

    if (updateMarketResultDto.marketsId) {
      updateData.marketsId = new Types.ObjectId(updateMarketResultDto.marketsId);
    }

    // First, update the market result
    const updatedResult = await this.marketResultModel
      .findByIdAndUpdate(id, updateData, { new: true })

    const savedResult = await updatedResult.save();

    // Ensure update is complete before calculating winners
    if (!updatedResult) {
      throw new NotFoundException('Market result not found after update');
    }

    // Prepare date and market ID for winner calculations
    const resultDate = updatedResult.date;
    const formattedDate = resultDate instanceof Date
      ? `${resultDate.getFullYear()}-${String(resultDate.getMonth() + 1).padStart(2, '0')}-${String(resultDate.getDate()).padStart(2, '0')}`
      : resultDate;

    const marketId = updatedResult.marketsId.toString();

    // Now call winner calculators after update is complete
    try {
      const result = await this.winnerCalculatorService.winnerCloseSingleDigitCalculator(marketId, formattedDate);
      console.log("Update - winnerCloseSingleDigitResult", JSON.stringify(result, null, 2));
    } catch (error: any) {
      console.error("Update - Error calculating close single digit winners:", error?.message || error);
      console.error("Error stack:", error?.stack);
    }

    try {
      const result = await this.winnerCalculatorService.winnerClosePanaCalculator(marketId, formattedDate);
      console.log("Update - winnerClosePanaResult", JSON.stringify(result, null, 2));
    } catch (error: any) {
      console.error("Update - Error calculating close pana winners:", error?.message || error);
      console.error("Error stack:", error?.stack);
    }

    try {
      const result = await this.winnerCalculatorService.winnerJodiDigitCalculator(marketId, formattedDate);
      console.log("Update - winnerJodiDigitResult", JSON.stringify(result, null, 2));
    } catch (error: any) {
      console.error("Update - Error calculating jodi digit winners:", error?.message || error);
      console.error("Error stack:", error?.stack);
    }

    try {
      const result = await this.winnerCalculatorService.fullSangamWinnerCalculator(marketId, formattedDate);
      console.log("Update - fullSangamWinnerResult", JSON.stringify(result, null, 2));
    } catch (error: any) {
      console.error("Update - Error calculating full sangam winners:", error?.message || error);
      console.error("Error stack:", error?.stack);
    }

    try {
      const result = await this.winnerCalculatorService.halfSangamAWinnerCalculator(marketId, formattedDate);
      console.log("Update - halfSangamAWinnerResult", JSON.stringify(result, null, 2));
    } catch (error: any) {
      console.error("Update - Error calculating half sangam A winners:", error?.message || error);
      console.error("Error stack:", error?.stack);
    }

    try {
      const result = await this.winnerCalculatorService.halfSangamBWinnerCalculator(marketId, formattedDate);
      console.log("Update - halfSangamBWinnerResult", JSON.stringify(result, null, 2));
    } catch (error: any) {
      console.error("Update - Error calculating half sangam B winners:", error?.message || error);
      console.error("Error stack:", error?.stack);
    }

    // Send notification if session is CLOSE
    if (updatedResult.session === Session.CLOSE) {
      try {
        // Fetch market result with populated market name
        const resultWithMarket = await this.marketResultModel
          .findById(updatedResult._id)
          .populate({
            path: 'marketsId',
            select: 'name',
          })
          .exec();

        if (resultWithMarket && resultWithMarket.marketsId) {
          const marketName = (resultWithMarket.marketsId as any).name || 'Market';
          const openPana = updatedResult.openPana !== null && updatedResult.openPana !== undefined
            ? updatedResult.openPana.toString()
            : '***';
          const openDigit = updatedResult.openDigit !== null && updatedResult.openDigit !== undefined
            ? updatedResult.openDigit.toString()
            : '*';
          const closeDigit = updatedResult.closeDigit !== null && updatedResult.closeDigit !== undefined
            ? updatedResult.closeDigit.toString()
            : '*';
          const closePana = updatedResult.closePana !== null && updatedResult.closePana !== undefined
            ? updatedResult.closePana.toString()
            : '***';

          // Format: {market-name} close {openPana}-{openDigit}{closeDigit}-{closePana}
          const notificationBody = `${marketName} close ${openPana}-${openDigit}${closeDigit}-${closePana}`;

          // Send notification to all users asynchronously (don't block the response)
          this.notificationService.sendPushNotificationToAll(
            'Market Result',
            notificationBody,
            {
              type: 'market-result',
              marketId: updatedResult.marketsId.toString(),
              session: updatedResult.session,
              date: formattedDate,
            }
          ).catch((error) => {
            console.error('Failed to send market result notification:', error);
          });
        }
      } catch (error: any) {
        console.error('Error sending market result notification:', error?.message || error);
        // Don't throw, continue with normal flow
      }
    }

    return updatedResult;
  }

  async findAll(
    filters?: {
      marketsId?: string;
      date?: string;
      session?: Session;
    },
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: MarketResultDocument[]; pagination: any }> {
    const query: any = {};

    if (filters?.marketsId) {
      query.marketsId = new Types.ObjectId(filters.marketsId);
    }

    if (filters?.date) {
      const filterDate = new Date(filters.date);
      const startOfDay = new Date(filterDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(filterDate);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = {
        $gte: startOfDay,
        $lte: endOfDay,
      };
    }

    if (filters?.session) {
      query.session = filters.session;
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.marketResultModel
        .find(query)
        .populate({
          path: 'marketsId',
          select: 'name',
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
      this.marketResultModel.countDocuments(query).exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async findOne(id: string): Promise<MarketResultDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid market result ID');
    }

    const marketResult = await this.marketResultModel
      .findById(id)
      .populate({
        path: 'marketsId',
        select: 'name',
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

    if (!marketResult) {
      throw new NotFoundException('Market result not found');
    }

    return marketResult;
  }

  // Resets bids (and their win-amount ledger entries) affected by a declared result back to
  // PENDING. Pass bidTypeFilter to only touch one session's bids (used by revertSession), or
  // omit it to roll back everything for the day (used by the hard-delete `remove` path).
  private async rollbackBidsAndLedgers(marketResult: MarketResultDocument, bidTypeFilter?: BidType): Promise<void> {
    const id = marketResult._id.toString();
    const logTag = bidTypeFilter ? `[MarketResultRevert:${bidTypeFilter}]` : '[MarketResultRevert]';
    console.log(`${logTag} Start rollback for resultId=${id}, marketId=${marketResult.marketsId}, date=${marketResult.date?.toISOString?.()}`);

    // Build an explicit UTC day-range from the stored result date to avoid timezone drift.
    const resultDateKey = marketResult.date.toISOString().split('T')[0]; // YYYY-MM-DD
    const startOfDay = new Date(`${resultDateKey}T00:00:00.000Z`);
    const endOfDay = new Date(`${resultDateKey}T23:59:59.999Z`);

    const relatedBids = await this.bidModel
      .find({
        marketId: marketResult.marketsId.toString(),
        status: { $in: [BidStatus.WON, BidStatus.LOST] },
        marketType: { $in: [MarketType.MAIN] },
        ...(bidTypeFilter ? { type: bidTypeFilter } : {}),
        $and: [
          {
            $or: [
              { createdAt: { $gte: startOfDay, $lte: endOfDay } },
              { updatedAt: { $gte: startOfDay, $lte: endOfDay } },
            ],
          },
        ],
      })
      .exec();

    console.log(`${logTag} Related bids fetched: ${relatedBids.length} (range ${startOfDay.toISOString()} -> ${endOfDay.toISOString()})`);

    const allAffectedBids = new Map<string, BidDocument>();
    for (const bid of relatedBids) {
      allAffectedBids.set(bid._id.toString(), bid);
    }

    // Also include winners discovered through same-day Win Amount ledgers.
    const sameDayWinLedgers = await this.balanceLedgerModel
      .find({
        particulars: TransactionType.WIN_AMOUNT,
        createdAt: { $gte: startOfDay, $lte: endOfDay },
        bidId: { $ne: null },
      })
      .exec();

    const sameDayLedgerBidIds = Array.from(
      new Set(
        sameDayWinLedgers
          .map((ledger) => ledger.bidId?.toString())
          .filter((bidId): bidId is string => Boolean(bidId)),
      ),
    ).map((bidId) => new Types.ObjectId(bidId));

    if (sameDayLedgerBidIds.length > 0) {
      const ledgerBids = await this.bidModel
        .find({
          _id: { $in: sameDayLedgerBidIds },
          marketId: marketResult.marketsId,
          ...(bidTypeFilter ? { type: bidTypeFilter } : {}),
          $or: [
            { marketType: MarketType.MAIN },
            { marketType: { $exists: false } },
          ],
        })
        .exec();
      for (const bid of ledgerBids) {
        allAffectedBids.set(bid._id.toString(), bid);
      }
      console.log(`${logTag} Added ledger-discovered bids: ${ledgerBids.length}`);
    }

    if (allAffectedBids.size > 0) {
      console.log(`${logTag} Total affected bids: ${allAffectedBids.size}`);
      const allAffectedBidIds = Array.from(allAffectedBids.keys()).map((bidId) => new Types.ObjectId(bidId));
      const winLedgers = await this.balanceLedgerModel
        .find({
          particulars: TransactionType.WIN_AMOUNT,
          bidId: { $in: allAffectedBidIds },
        })
        .exec();

      console.log(`${logTag} Win ledgers fetched for affected bids: ${winLedgers.length}`);

      // Track net credited win amount per bid (credit - debit) so revert is accurate.
      const netWinAmountByBidId = new Map<string, number>();
      for (const ledger of winLedgers) {
        const bidId = ledger.bidId?.toString();
        if (!bidId) {
          continue;
        }
        const currentNet = netWinAmountByBidId.get(bidId) || 0;
        const nextNet = currentNet + (ledger.credit || 0) - (ledger.debit || 0);
        netWinAmountByBidId.set(bidId, nextNet);
      }

      const userWinTotals = new Map<string, number>();
      for (const bid of allAffectedBids.values()) {
        if (bid.status !== BidStatus.WON) {
          continue;
        }
        const ledgerWinAmount = netWinAmountByBidId.get(bid._id.toString()) || 0;
        const bidWinAmount = bid.winAmount || 0;
        const amountToRevert = Math.max(ledgerWinAmount, bidWinAmount);
        if (!amountToRevert) {
          continue;
        }
        const userId = bid.userId.toString();
        userWinTotals.set(userId, (userWinTotals.get(userId) || 0) + amountToRevert);
      }

      console.log(`${logTag} Users with winning rollback: ${userWinTotals.size}`);
      for (const [userId, totalWin] of userWinTotals.entries()) {
        console.log(`${logTag} User rollback summary: userId=${userId}, totalWinToRevert=${totalWin}`);
      }

      for (const bid of allAffectedBids.values()) {
        const ledgerWinAmount = netWinAmountByBidId.get(bid._id.toString()) || 0;
        const bidWinAmount = bid.winAmount || 0;
        const amountToRevert = Math.max(ledgerWinAmount, bidWinAmount);

        if (bid.status === BidStatus.WON && amountToRevert > 0) {
          const userId = bid.userId.toString();
          let deductedBalance: number;
          try {
            deductedBalance = await this.amountService.deductBalance(userId, amountToRevert);
            console.log(`${logTag} Balance deducted: bidId=${bid._id.toString()}, userId=${userId}, amount=${amountToRevert}, newBalance=${deductedBalance}`);
          } catch (error: any) {
            // Don't block revert if current balance is lower; force balance rollback for consistency.
            const currentBalance = await this.amountService.getBalance(userId);
            deductedBalance = currentBalance - amountToRevert;
            await this.amountService.setBalance(userId, deductedBalance);
            console.log(`${logTag} Balance force-set fallback: bidId=${bid._id.toString()}, userId=${userId}, amount=${amountToRevert}, prevBalance=${currentBalance}, newBalance=${deductedBalance}, error=${error?.message || error}`);
          }
          const ledgerEntry = new this.balanceLedgerModel({
            userId: bid.userId,
            particulars: TransactionType.WIN_AMOUNT,
            debit: amountToRevert,
            credit: 0,
            balance: deductedBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Result revert - winning reversed for bid ${bid._id.toString()}`,
          });
          await ledgerEntry.save();
          console.log(`${logTag} Reverse ledger saved: bidId=${bid._id.toString()}, amount=${amountToRevert}`);
        }

        const prevStatus = bid.status;
        const prevWinAmount = bid.winAmount || 0;
        bid.status = BidStatus.PENDING;
        bid.winAmount = 0;
        await bid.save();
        console.log(`${logTag} Bid reset: bidId=${bid._id.toString()}, status=${prevStatus}->${bid.status}, winAmount=${prevWinAmount}->0`);
      }
    } else {
      console.log(`${logTag} No affected bids found for resultId=${id}`);
    }
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid market result ID');
    }

    const marketResult = await this.marketResultModel.findById(id).exec();
    if (!marketResult) {
      throw new NotFoundException('Market result not found');
    }

    await this.rollbackBidsAndLedgers(marketResult);

    await this.marketResultModel.findByIdAndDelete(id).exec();
    console.log(`[MarketResultRevert] Market result deleted: resultId=${id}`);
  }

  // Reverts only the Open or only the Close half of a declared result, instead of wiping the
  // whole record. Close revert rolls back close-only bids and drops the doc back to an
  // OPEN-only state; Open revert rolls back open-only bids and deletes the record, but is
  // blocked once Close has been declared (jodi/sangam bids depend on both halves being present).
  async revertSession(id: string, session: Session): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid market result ID');
    }

    const marketResult = await this.marketResultModel.findById(id).exec();
    if (!marketResult) {
      throw new NotFoundException('Market result not found');
    }

    if (session === Session.CLOSE) {
      const hasClose = marketResult.closeDigit !== null && marketResult.closeDigit !== undefined;
      if (!hasClose) {
        throw new BadRequestException('This result does not have a Close result declared yet.');
      }

      await this.rollbackBidsAndLedgers(marketResult, BidType.CLOSE);

      marketResult.session = Session.OPEN;
      marketResult.closePana = null;
      marketResult.closeDigit = null;
      await marketResult.save();
      console.log(`[MarketResultRevert:close] Close data cleared, result reverted to OPEN: resultId=${id}`);
    } else {
      if (marketResult.session === Session.CLOSE) {
        throw new BadRequestException('Close result is already declared for this entry. Revert Close first before reverting Open.');
      }

      await this.rollbackBidsAndLedgers(marketResult, BidType.OPEN);

      await this.marketResultModel.findByIdAndDelete(id).exec();
      console.log(`[MarketResultRevert:open] Market result deleted: resultId=${id}`);
    }
  }

  async findLatestByMarketIds(marketIds: Types.ObjectId[]): Promise<Map<string, MarketResultDocument>> {
    if (!marketIds || marketIds.length === 0) {
      return new Map();
    }

    const { filterDate, endOfDay, formattedDate } = await this.winnerCalculatorService.parseDateRange(new Date().toISOString());

    // Get the latest market result for each market using aggregation
    const latestResults = await this.marketResultModel
      .aggregate([
        {
          $match: {
            marketsId: { $in: marketIds },
            date: { $gte: filterDate, $lte: endOfDay },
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
    const results = await this.marketResultModel
      .find({
        _id: { $in: resultIds },
      })
      .populate({
        path: 'marketsId',
        select: 'name',
      })
      .exec();

    // Create a map of marketId -> result
    const resultMap = new Map<string, MarketResultDocument>();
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

  async findByMarketAndGameType(
    marketsId: string,
    gameType: 'pana' | 'jodi',
  ): Promise<any[]> {
    if (!Types.ObjectId.isValid(marketsId)) {
      throw new BadRequestException('Invalid market ID');
    }

    const query: any = {
      marketsId: new Types.ObjectId(marketsId),
    };

    // Fetch all market results for this market, sorted by date ascending (oldest first)
    const marketResults = await this.marketResultModel
      .find(query)
      .sort({ date: 1, createdAt: 1 })
      .exec();

    // Format results based on gameType
    const formattedResults = marketResults.map((result) => {
      const baseData = {
        date: result.date.toISOString().split('T')[0], // Format as YYYY-MM-DD
      };

      if (gameType === 'pana') {
        return {
          ...baseData,
          closePana: result.closePana,
          openPana: result.openPana,
          closeDigit: result.closeDigit,
          openDigit: result.openDigit,
        };
      } else if (gameType === 'jodi') {
        return {
          ...baseData,
          closeDigit: result.closeDigit,
          openDigit: result.openDigit,
        };
      }

      return baseData;
    });

    return formattedResults;
  }

  async bulkUploadFromXlsx(
    fileBuffer: Buffer,
    marketsId: string,
    createdBy: string,
    onProgress?: (progress: {
      current: number;
      total: number;
      percentage: number;
      success: number;
      failed: number;
      currentRow?: number;
    }) => void,
  ): Promise<{ success: number; failed: number; errors: any[]; total: number }> {
    try {
      // Parse XLSX file
      const workbook = XLSX.read(fileBuffer, {
        type: 'buffer',
        cellDates: true, // Parse dates as Date objects
        cellNF: false, // Don't parse number formats
        cellText: false, // Use raw values
      });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet, {
        raw: false, // Convert values to strings/numbers
        defval: null, // Default value for empty cells
      });

      if (!data || data.length === 0) {
        throw new BadRequestException('XLSX file is empty or has no data');
      }

      const totalRows = data.length;
      const results = {
        success: 0,
        failed: 0,
        errors: [] as any[],
        total: totalRows,
      };

      // Process each row
      for (let i = 0; i < data.length; i++) {
        const row: any = data[i];
        const rowNumber = i + 2; // +2 because Excel rows start at 1 and we have header

        try {
          // Extract data from row (case-insensitive column matching)
          const dateValue = row.Date || row.date || row.DATE;
          const openPana = row.openPana || row.OpenPana || row.OPENPANA;
          const openDigit = row.openDigit || row.OpenDigit || row.OPENDIGIT;
          const closeDigit = row.closeDigit || row.CloseDigit || row.CLOSEDIGIT;
          const closePana = row.closePana || row.ClosePana || row.CLOSEPANA;

          // Validate required fields
          if (!dateValue) {
            throw new Error(`Row ${rowNumber}: Date is required`);
          }

          // Parse date - handle various formats
          let resultDate: Date;
          if (dateValue instanceof Date) {
            resultDate = dateValue;
          } else if (typeof dateValue === 'number') {
            // Excel date serial number (days since 1900-01-01)
            // Excel epoch starts on 1900-01-01, but Excel incorrectly treats 1900 as a leap year
            const excelEpoch = new Date(1899, 11, 30);
            resultDate = new Date(excelEpoch.getTime() + dateValue * 24 * 60 * 60 * 1000);
          } else if (typeof dateValue === 'string') {
            // Try parsing as ISO date or standard date string
            const parsed = new Date(dateValue);
            if (isNaN(parsed.getTime())) {
              throw new Error(`Row ${rowNumber}: Invalid date format: ${dateValue}`);
            }
            resultDate = parsed;
          } else {
            throw new Error(`Row ${rowNumber}: Invalid date value`);
          }

          // Set time to start of day
          resultDate.setHours(0, 0, 0, 0);
          const startOfDay = new Date(resultDate);
          startOfDay.setHours(0, 0, 0, 0);
          const endOfDay = new Date(resultDate);
          endOfDay.setHours(23, 59, 59, 999);

          // Convert numeric values - treat "*" as null
          const openPanaNum = (openPana !== undefined && openPana !== null && openPana !== '' && openPana !== '*')
            ? Number(openPana)
            : null;
          const openDigitNum = (openDigit !== undefined && openDigit !== null && openDigit !== '' && openDigit !== '*')
            ? Number(openDigit)
            : null;
          const closeDigitNum = (closeDigit !== undefined && closeDigit !== null && closeDigit !== '' && closeDigit !== '*')
            ? Number(closeDigit)
            : null;
          const closePanaNum = (closePana !== undefined && closePana !== null && closePana !== '' && closePana !== '*')
            ? Number(closePana)
            : null;

          // Default values
          const percentage = Percentage.NO;
          const session = Session.CLOSE;

          // Check if an existing OPEN result exists for this market and date
          const existingOpenResult = await this.marketResultModel.findOne({
            marketsId: new Types.ObjectId(marketsId),
            date: {
              $gte: startOfDay,
              $lte: endOfDay,
            },
            session: Session.OPEN,
          });

          if (existingOpenResult) {
            // Update existing OPEN result to CLOSE with new data
            await this.marketResultModel.findByIdAndUpdate(
              existingOpenResult._id,
              {
                date: resultDate,
                marketsId: new Types.ObjectId(marketsId),
                session: Session.CLOSE,
                percentage,
                openPana: openPanaNum,
                openDigit: openDigitNum,
                closePana: closePanaNum,
                closeDigit: closeDigitNum,
                updatedBy: new Types.ObjectId(createdBy),
              },
              { new: true },
            ).exec();

            // Calculate winners for all game types
            const formattedDate = `${resultDate.getFullYear()}-${String(resultDate.getMonth() + 1).padStart(2, '0')}-${String(resultDate.getDate()).padStart(2, '0')}`;

            try {
              await this.winnerCalculatorService.winnerCloseSingleDigitCalculator(marketsId, formattedDate);
            } catch (error) {
              console.error("Error calculating close single digit winners:", error);
            }

            try {
              await this.winnerCalculatorService.winnerClosePanaCalculator(marketsId, formattedDate);
            } catch (error) {
              console.error("Error calculating close pana winners:", error);
            }

            try {
              await this.winnerCalculatorService.winnerJodiDigitCalculator(marketsId, formattedDate);
            } catch (error) {
              console.error("Error calculating double digit winners:", error);
            }

            try {
              await this.winnerCalculatorService.fullSangamWinnerCalculator(marketsId, formattedDate);
            } catch (error) {
              console.error("Error calculating full sangam winners:", error);
            }

            try {
              await this.winnerCalculatorService.halfSangamAWinnerCalculator(marketsId, formattedDate);
            } catch (error) {
              console.error("Error calculating half sangam A winners:", error);
            }

            try {
              await this.winnerCalculatorService.halfSangamBWinnerCalculator(marketsId, formattedDate);
            } catch (error) {
              console.error("Error calculating half sangam B winners:", error);
            }

            results.success++;
          } else {
            // Check if CLOSE result already exists
            const existingCloseResult = await this.marketResultModel.findOne({
              marketsId: new Types.ObjectId(marketsId),
              date: {
                $gte: startOfDay,
                $lte: endOfDay,
              },
              session: Session.CLOSE,
            });

            if (existingCloseResult) {
              // Update existing CLOSE result
              await this.marketResultModel.findByIdAndUpdate(
                existingCloseResult._id,
                {
                  date: resultDate,
                  marketsId: new Types.ObjectId(marketsId),
                  session: Session.CLOSE,
                  percentage,
                  openPana: openPanaNum,
                  openDigit: openDigitNum,
                  closePana: closePanaNum,
                  closeDigit: closeDigitNum,
                  updatedBy: new Types.ObjectId(createdBy),
                },
                { new: true },
              ).exec();

              // Calculate winners for all game types
              const formattedDate2 = `${resultDate.getFullYear()}-${String(resultDate.getMonth() + 1).padStart(2, '0')}-${String(resultDate.getDate()).padStart(2, '0')}`;

              try {
                await this.winnerCalculatorService.winnerCloseSingleDigitCalculator(marketsId, formattedDate2);
              } catch (error) {
                console.error("Error calculating close single digit winners:", error);
              }

              try {
                await this.winnerCalculatorService.winnerClosePanaCalculator(marketsId, formattedDate2);
              } catch (error) {
                console.error("Error calculating close pana winners:", error);
              }

              try {
                await this.winnerCalculatorService.winnerJodiDigitCalculator(marketsId, formattedDate2);
              } catch (error) {
                console.error("Error calculating double digit winners:", error);
              }

              try {
                await this.winnerCalculatorService.fullSangamWinnerCalculator(marketsId, formattedDate2);
              } catch (error) {
                console.error("Error calculating full sangam winners:", error);
              }

              try {
                await this.winnerCalculatorService.halfSangamAWinnerCalculator(marketsId, formattedDate2);
              } catch (error) {
                console.error("Error calculating half sangam A winners:", error);
              }

              try {
                await this.winnerCalculatorService.halfSangamBWinnerCalculator(marketsId, formattedDate2);
              } catch (error) {
                console.error("Error calculating half sangam B winners:", error);
              }

              results.success++;
            } else {
              // Create new CLOSE result
              const marketResult = new this.marketResultModel({
                date: resultDate,
                marketsId: new Types.ObjectId(marketsId),
                session: Session.CLOSE,
                percentage,
                openPana: openPanaNum,
                openDigit: openDigitNum,
                closePana: closePanaNum,
                closeDigit: closeDigitNum,
                createdBy: new Types.ObjectId(createdBy),
              });

              const savedResult = await marketResult.save();

              // Calculate winners for all game types
              const formattedDate = `${resultDate.getFullYear()}-${String(resultDate.getMonth() + 1).padStart(2, '0')}-${String(resultDate.getDate()).padStart(2, '0')}`;

              try {
                await this.winnerCalculatorService.winnerCloseSingleDigitCalculator(marketsId, formattedDate);
              } catch (error) {
                console.error("Error calculating close single digit winners:", error);
              }

              try {
                await this.winnerCalculatorService.winnerClosePanaCalculator(marketsId, formattedDate);
              } catch (error) {
                console.error("Error calculating close pana winners:", error);
              }

              try {
                await this.winnerCalculatorService.winnerJodiDigitCalculator(marketsId, formattedDate);
              } catch (error) {
                console.error("Error calculating jodi digit winners:", error);
              }

              try {
                await this.winnerCalculatorService.fullSangamWinnerCalculator(marketsId, formattedDate);
              } catch (error) {
                console.error("Error calculating full sangam winners:", error);
              }

              try {
                await this.winnerCalculatorService.halfSangamAWinnerCalculator(marketsId, formattedDate);
              } catch (error) {
                console.error("Error calculating half sangam A winners:", error);
              }

              try {
                await this.winnerCalculatorService.halfSangamBWinnerCalculator(marketsId, formattedDate);
              } catch (error) {
                console.error("Error calculating half sangam B winners:", error);
              }

              results.success++;
            }
          }

          // Report progress after each row
          if (onProgress) {
            const current = i + 1;
            const percentage = Math.round((current / totalRows) * 100);
            onProgress({
              current,
              total: totalRows,
              percentage,
              success: results.success,
              failed: results.failed,
              currentRow: rowNumber,
            });
          }
        } catch (error: any) {
          results.failed++;
          results.errors.push({
            row: rowNumber,
            error: error.message || 'Unknown error',
          });

          // Report progress even on error
          if (onProgress) {
            const current = i + 1;
            const percentage = Math.round((current / totalRows) * 100);
            onProgress({
              current,
              total: totalRows,
              percentage,
              success: results.success,
              failed: results.failed,
              currentRow: rowNumber,
            });
          }
        }
      }

      return results;
    } catch (error: any) {
      throw new BadRequestException(`Failed to process XLSX file: ${error.message}`);
    }
  }
}

