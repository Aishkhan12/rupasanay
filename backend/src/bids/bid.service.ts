import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AmountService } from '../common/firebase/amount.service';
import { GameTypeRateService } from '../game-type-rates/game-type-rate.service';
import { Session } from '../markets/market-result.schema';
import { MarketResultService } from '../markets/market-result.service';
import { DisableGame, HideOpen } from '../markets/market.schema';
import { MarketService } from '../markets/market.service';
import { DisableGame as StarlineDisableGame } from '../starline-markets/starline-market.schema';
import { StarlineGameTypeRateService } from '../starline-game-type-rates/starline-game-type-rate.service';
import { StarlineMarketService } from '../starline-markets/starline-market.service';
import { BalanceLedger, BalanceLedgerDocument, TransactionType } from '../users/balance-ledger.schema';
import { UserService } from '../users/user.service';
import { Bid, BidDocument, BidStatus, BidType, GameType, MarketType } from './bid.schema';
import { CreateBidDto } from './dto/create-bid.dto';
import { GAME_TYPE_RATE_ALIASES, resolveGameType } from './game-type-alias.constants';

@Injectable()
export class BidService {
  constructor(
    @InjectModel(Bid.name) private bidModel: Model<BidDocument>,
    @InjectModel(BalanceLedger.name) private balanceLedgerModel: Model<BalanceLedgerDocument>,
    private userService: UserService,
    private marketService: MarketService,
    private marketResultService: MarketResultService,
    private amountService: AmountService,
    private starlineMarketService: StarlineMarketService,
    private gameTypeRateService: GameTypeRateService,
    private starlineGameTypeRateService: StarlineGameTypeRateService,
  ) { }

  async create(createBidDto: CreateBidDto, userId: string): Promise<BidDocument | BidDocument[]> {
    // Normalize aliased game types (e.g. group_jodi -> jodi_digit) up front so the
    // bid is stored, priced, and settled under its real gameType from creation.
    createBidDto.gameType = resolveGameType(createBidDto.gameType) as GameType;

    // Validate market exists
    const market = await this.marketService.findOne(createBidDto.marketId);
    if (!market) {
      throw new NotFoundException('Market not found');
    }

    if (market.hideOpen === HideOpen.ENABLE) {
      throw new BadRequestException('This market is not available');
    }

    if (market.disableGame === DisableGame.YES) {
      throw new BadRequestException('This game is currently disabled');
    }

    // Validate open time: Stop open bidding when market open time has started
    if (createBidDto.type === BidType.OPEN) {
      const currentTime = new Date();
      const openTimeInMinutes = this.getCurrentTimeInMinutes(new Date(market.openTime));
      const currentTimeInMinutes = this.getCurrentTimeInMinutes(currentTime);

      // If current time is greater than or equal to open time, stop open bidding
      if (currentTimeInMinutes >= openTimeInMinutes) {
        throw new BadRequestException(
          `Open Time has passed.`,
        );
      }
    }

    // Validate close time: Stop close bidding when market close time has started
    if (createBidDto.type === BidType.CLOSE) {
      const currentTime = new Date();
      const closeTimeInMinutes = this.getCurrentTimeInMinutes(new Date(market.closeTime));
      const currentTimeInMinutes = this.getCurrentTimeInMinutes(currentTime);

      // If current time is greater than or equal to close time, stop close bidding
      if (currentTimeInMinutes >= closeTimeInMinutes) {
        throw new BadRequestException(
          `Close Time has passed.`,
        );
      }
    }

    // Check latest market result to prevent bidding on declared results
    const latestResultsMap = await this.marketResultService.findLatestByMarketIds([
      new Types.ObjectId(createBidDto.marketId),
    ]);
    const latestResult = latestResultsMap.get(createBidDto.marketId);

    if (latestResult) {
      const resultSession = latestResult.session;
      const hasCloseResult = latestResult.closeDigit !== null && latestResult.closeDigit !== undefined;

      if (createBidDto.type === BidType.CLOSE && resultSession === Session.OPEN) {
        const restrictedGameTypes = [
          GameType.JODI_DIGIT,
          GameType.HALF_SANGAM,
          GameType.FULL_SANGAM,
          GameType.GROUP_JODI,
        ];

        if (restrictedGameTypes.includes(createBidDto.gameType)) {
          throw new BadRequestException(
            `Open result is already declared.`,
          );
        }
      }

      // If latest result session is "open", only open is declared - can't bid on "open"
      if (createBidDto.type === BidType.OPEN && resultSession === Session.OPEN) {
        throw new BadRequestException('Open result is already declared.');
      }

      // If latest result session is "close" or closeDigit exists, close is declared - can't bid on "close"
      if (createBidDto.type === BidType.CLOSE && (resultSession === Session.CLOSE || hasCloseResult)) {
        throw new BadRequestException('Close result is already declared.');
      }
    }

    // Validate user exists and has sufficient balance
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Validate bid table matches totals
    const calculatedTotalBid = createBidDto.bidTable.length;
    const calculatedTotalPoints = createBidDto.bidTable.reduce(
      (sum, item) => sum + item.bid,
      0,
    );

    if (calculatedTotalBid !== createBidDto.totalBid) {
      throw new BadRequestException(
        `Total bid count mismatch. Expected ${calculatedTotalBid}, got ${createBidDto.totalBid}`,
      );
    }

    if (calculatedTotalPoints !== createBidDto.totalPoints) {
      throw new BadRequestException(
        `Total points mismatch. Expected ${calculatedTotalPoints}, got ${createBidDto.totalPoints}`,
      );
    }

    // Check if user has sufficient balance
    const hasBalance = await this.amountService.hasSufficientBalance(userId, createBidDto.totalPoints);
    if (!hasBalance) {
      throw new BadRequestException('Insufficient balance');
    }

    // Get initial balance
    const previousBalance = await this.amountService.getBalance(userId);
    let currentBalance = previousBalance;

    // Create separate bid for each item in bidTable
    const createdBids: BidDocument[] = [];
    const ledgerEntries = [];

    try {
      for (const bidItem of createBidDto.bidTable) {
        // Check balance for this bid
        const hasBalanceForBid = await this.amountService.hasSufficientBalance(userId, bidItem.bid);
        if (!hasBalanceForBid) {
          // Rollback: Delete all created bids
          for (const createdBid of createdBids) {
            await this.bidModel.findByIdAndDelete(createdBid._id);
          }
          throw new BadRequestException(`Insufficient balance for digit ${bidItem.digit}`);
        }

        let bid;

        if (createBidDto?.gameType === GameType.SP_DP_TP) {
          // Create bid for this item
          bid = new this.bidModel({
            userId,
            marketId: createBidDto.marketId,
            marketType: MarketType.MAIN,
            gameType: resolveGameType(bidItem?.gameType) as GameType,
            type: createBidDto.type,
            bidTable: bidItem, // Single object with digit and bid
            totalBid: 1,
            totalPoints: bidItem.bid,
            status: BidStatus.PENDING,
          });
        } else {
          bid = new this.bidModel({
            userId,
            marketId: createBidDto.marketId,
            marketType: MarketType.MAIN,
            gameType: createBidDto.gameType,
            type: createBidDto.type,
            bidTable: bidItem, // Single object with digit and bid
            totalBid: 1,
            totalPoints: bidItem.bid,
            status: BidStatus.PENDING,
          });
        }

        const savedBid = await bid.save();
        createdBids.push(savedBid);

        // Update balance in Firebase
        currentBalance = await this.amountService.deductBalance(userId, bidItem.bid);

        // Create ledger entry for this bid
        const ledgerEntry = new this.balanceLedgerModel({
          userId: user._id,
          particulars: TransactionType.GAME_AMOUNT,
          debit: bidItem.bid,
          credit: 0,
          balance: currentBalance,
          createdBy: null, // User-initiated transaction
          bidId: savedBid._id, // Link to bid
          remarks: `Bid placed for ${createBidDto.gameType} - Digit: ${bidItem.digit} - Market: ${market.name}`,
        });

        const savedLedgerEntry = await ledgerEntry.save();
        ledgerEntries.push(savedLedgerEntry);
      }

      // Balance is already updated in Firebase during the loop

      // Return single bid if only one, otherwise return array
      return createdBids.length === 1 ? createdBids[0] : createdBids;
    } catch (error) {
      // Rollback: Delete all created bids if any error occurs
      for (const createdBid of createdBids) {
        await this.bidModel.findByIdAndDelete(createdBid._id);
      }
      // Rollback: Delete all created ledger entries
      for (const ledgerEntry of ledgerEntries) {
        await this.balanceLedgerModel.findByIdAndDelete(ledgerEntry._id);
      }
      throw error;
    }
  }

  /**
   * Create bids for Starline market. Validates against starline market openTime only (no close/result checks).
   */
  async createStarline(createBidDto: CreateBidDto, userId: string): Promise<BidDocument | BidDocument[]> {
    const market = await this.starlineMarketService.findOne(createBidDto.marketId);
    if (!market) {
      throw new NotFoundException('Starline market not found');
    }

    if (market.disableGame === StarlineDisableGame.YES) {
      throw new BadRequestException('This game is currently disabled');
    }

    // Starline: only allow bidding before openTime (startline time)
    const currentTime = new Date();
    const openTimeInMinutes = this.getCurrentTimeInMinutes(new Date(market.openTime));
    const currentTimeInMinutes = this.getCurrentTimeInMinutes(currentTime);
    if (currentTimeInMinutes >= openTimeInMinutes) {
      throw new BadRequestException('Starline open time has passed.');
    }

    const user = await this.userService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const calculatedTotalBid = createBidDto.bidTable.length;
    const calculatedTotalPoints = createBidDto.bidTable.reduce((sum, item) => sum + item.bid, 0);
    if (calculatedTotalBid !== createBidDto.totalBid) {
      throw new BadRequestException(`Total bid count mismatch. Expected ${calculatedTotalBid}, got ${createBidDto.totalBid}`);
    }
    if (calculatedTotalPoints !== createBidDto.totalPoints) {
      throw new BadRequestException(`Total points mismatch. Expected ${calculatedTotalPoints}, got ${createBidDto.totalPoints}`);
    }

    const hasBalance = await this.amountService.hasSufficientBalance(userId, createBidDto.totalPoints);
    if (!hasBalance) {
      throw new BadRequestException('Insufficient balance');
    }

    let currentBalance = await this.amountService.getBalance(userId);
    const createdBids: BidDocument[] = [];
    const ledgerEntries = [];

    try {
      for (const bidItem of createBidDto.bidTable) {
        const hasBalanceForBid = await this.amountService.hasSufficientBalance(userId, bidItem.bid);
        if (!hasBalanceForBid) {
          for (const createdBid of createdBids) {
            await this.bidModel.findByIdAndDelete(createdBid._id);
          }
          throw new BadRequestException(`Insufficient balance for digit ${bidItem.digit}`);
        }

        const bid = new this.bidModel({
          userId,
          marketId: null, // starline bid: use starlineMarketId only
          starlineMarketId: market._id,
          marketType: MarketType.STARLINE,
          gameType: createBidDto.gameType,
          type: createBidDto.type,
          bidTable: bidItem,
          totalBid: 1,
          totalPoints: bidItem.bid,
          status: BidStatus.PENDING,
        });
        const savedBid = await bid.save();
        createdBids.push(savedBid);

        currentBalance = await this.amountService.deductBalance(userId, bidItem.bid);

        const ledgerEntry = new this.balanceLedgerModel({
          userId: user._id,
          particulars: TransactionType.GAME_AMOUNT,
          debit: bidItem.bid,
          credit: 0,
          balance: currentBalance,
          createdBy: null,
          bidId: savedBid._id,
          remarks: `Starline bid - ${createBidDto.gameType} - Digit: ${bidItem.digit} - Market: ${market.name}`,
        });
        const savedLedgerEntry = await ledgerEntry.save();
        ledgerEntries.push(savedLedgerEntry);
      }
      return createdBids.length === 1 ? createdBids[0] : createdBids;
    } catch (error) {
      for (const createdBid of createdBids) {
        await this.bidModel.findByIdAndDelete(createdBid._id);
      }
      for (const ledgerEntry of ledgerEntries) {
        await this.balanceLedgerModel.findByIdAndDelete(ledgerEntry._id);
      }
      throw error;
    }
  }

  async findAllByUser(
    userId: string,
    page: number = 1,
    limit: number = 10,
    marketId?: string,
    gameType?: string,
    status?: string,
    marketType?: string, // 'main' or 'starline'
  ) {
    const skip = (page - 1) * limit;
    const query: any = { userId };

    // Filter by market type (main or starline)
    if (marketType === 'main') {
      // Only main market bids
      query.$or = [
        { starlineMarketId: null },
        { starlineMarketId: { $exists: false } },
      ];
      query.marketType = { $ne: MarketType.STARLINE };
    } else if (marketType === 'starline') {
      // Only starline market bids
      query.$or = [
        { starlineMarketId: { $exists: true, $ne: null } },
        { marketType: MarketType.STARLINE },
      ];
    }

    if (marketId) {
      if (marketType === 'starline') {
        query.starlineMarketId = marketId;
      } else {
        query.marketId = marketId;
      }
    }

    if (gameType) {
      query.gameType = gameType;
    }

    if (status) {
      query.status = status;
    }

    const [bids, total] = await Promise.all([
      this.bidModel
        .find(query)
        .populate('userId', 'name number whatsappNumber')
        .populate('marketId', 'name openTime closeTime')
        .populate('starlineMarketId', 'name openTime')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.bidModel.countDocuments(query),
    ]);

    return {
      data: bids,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userId?: string): Promise<BidDocument> {
    const query: any = { _id: id };
    if (userId) {
      query.userId = userId;
    }

    const bid = await this.bidModel
      .findOne(query)
      .populate('marketId', 'name openTime closeTime')
      .populate('starlineMarketId', 'name openTime')
      .populate('userId', 'name number')
      .exec();

    if (!bid) {
      throw new NotFoundException('Bid not found');
    }

    return bid;
  }

  async updateStatus(
    id: string,
    status: BidStatus,
    winAmount?: number,
    remarks?: string,
  ): Promise<BidDocument> {
    const bid = await this.bidModel.findById(id);
    if (!bid) {
      throw new NotFoundException('Bid not found');
    }

    bid.status = status;
    if (winAmount !== undefined) {
      bid.winAmount = winAmount;
    }
    if (remarks) {
      bid.remarks = remarks;
    }

    return bid.save();
  }

  // Get all bids (Admin master - all users)
  async findAllForAdmin(
    page: number = 1,
    limit: number = 10,
    userId?: string,
    marketId?: string,
    gameType?: string,
    status?: string,
  ) {
    const skip = (page - 1) * limit;
    const query: any = {};

    if (userId) {
      query.userId = userId;
    }

    if (marketId) {
      query.$or = [{ marketId: new Types.ObjectId(marketId) }, { starlineMarketId: new Types.ObjectId(marketId) }];
    }

    if (gameType) {
      query.gameType = gameType;
    }

    if (status) {
      query.status = status;
    }

    const [bids, total] = await Promise.all([
      this.bidModel
        .find(query)
        .populate('userId', 'name number whatsappNumber')
        .populate('marketId', 'name openTime closeTime')
        .populate('starlineMarketId', 'name openTime')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.bidModel.countDocuments(query),
    ]);

    return {
      data: bids,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get winning bids for user
  async findWinningBidsByUser(
    userId: string,
    page: number = 1,
    limit: number = 10,
    marketId?: string,
    gameType?: string,
    marketType?: string, // 'main' or 'starline'
  ) {
    const skip = (page - 1) * limit;
    const query: any = {
      userId,
      status: BidStatus.WON,
      winAmount: { $gt: 0 },
    };

    // Filter by market type (main or starline)
    if (marketType === 'main') {
      // Only main market bids
      query.$or = [
        { starlineMarketId: null },
        { starlineMarketId: { $exists: false } },
      ];
      query.marketType = { $ne: MarketType.STARLINE };
    } else if (marketType === 'starline') {
      // Only starline market bids
      query.$or = [
        { starlineMarketId: { $exists: true, $ne: null } },
        { marketType: MarketType.STARLINE },
      ];
    }

    if (marketId) {
      if (marketType === 'starline') {
        query.starlineMarketId = marketId;
      } else {
        query.marketId = marketId;
      }
    }

    if (gameType) {
      query.gameType = gameType;
    }

    const [bids, total] = await Promise.all([
      this.bidModel
        .find(query)
        .populate('marketId', 'name openTime closeTime')
        .populate('starlineMarketId', 'name openTime')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.bidModel.countDocuments(query),
    ]);

    return {
      data: bids,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get all winning bids (Admin - all users). starlineOnly=true filters by starline markets only.
  async findAllWinningBidsForAdmin(
    page: number = 1,
    limit: number = 10,
    userId?: string,
    marketId?: string,
    gameType?: string,
    starlineOnly?: boolean,
  ) {
    const skip = (page - 1) * limit;
    const query: any = {
      status: BidStatus.WON,
      winAmount: { $gt: 0 },
    };

    if (userId) {
      query.userId = userId;
    }

    if (starlineOnly) {
      const starlineMarketIds = await this.starlineMarketService.findAllIds();
      if (starlineMarketIds.length === 0) {
        return { data: [], pagination: { page, limit, total: 0, totalPages: 0 } };
      }
      query.starlineMarketId = { $in: starlineMarketIds };
    } else {
      // Main market Win History: only bids with marketId (exclude starline)
      query.$or = [
        { starlineMarketId: null },
        { starlineMarketId: { $exists: false } },
      ];
      if (marketId) {
        query.marketId = marketId;
      }
    }

    if (gameType) {
      query.gameType = gameType;
    }

    const populateMarket = starlineOnly
      ? { path: 'starlineMarketId', select: 'name openTime' }
      : { path: 'marketId', select: 'name openTime closeTime' };

    const [bids, total] = await Promise.all([
      this.bidModel
        .find(query)
        .populate('userId', 'name number whatsappNumber')
        .populate(populateMarket)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.bidModel.countDocuments(query),
    ]);

    return {
      data: bids,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get all bids formatted for General Market Records (Admin) - only main/regular market bids
  async findAllForGeneralMarketRecords(
    page: number = 1,
    limit: number = 10,
    marketId?: string,
    search?: string,
    status?: string,
  ) {
    const skip = (page - 1) * limit;
    const query: any = {};

    // Only main (regular) market records - exclude starline bids
    query.$or = [
      { starlineMarketId: null },
      { starlineMarketId: { $exists: false } },
    ];

    if (marketId) {
      query.marketId = marketId;
    }

    if (status) {
      query.status = status;
    }

    // Build search query for populated fields
    // We'll fetch all matching bids and filter after populate
    let bidsQuery = this.bidModel
      .find(query)
      .populate('userId', 'name number whatsappNumber')
      .populate('marketId', 'name')
      .sort({ createdAt: -1 });

    // If search is provided, we need to filter after populate
    // First, get all bids without search to count total
    const allBids = search
      ? await this.bidModel
        .find(query)
        .populate('userId', 'name number whatsappNumber')
        .populate('marketId', 'name')
        .sort({ createdAt: -1 })
        .exec()
      : null;

    // Apply search filter if provided
    let filteredBids = allBids;
    if (search && allBids) {
      const searchLower = search.toLowerCase();
      filteredBids = allBids.filter((bid: any) => {
        const userName = bid.userId?.name?.toLowerCase() || '';
        const userNumber = bid.userId?.number?.toLowerCase() || '';
        const userWhatsapp = bid.userId?.whatsappNumber?.toLowerCase() || '';
        const marketName = bid.marketId?.name?.toLowerCase() || '';
        return (
          userName.includes(searchLower) ||
          userNumber.includes(searchLower) ||
          userWhatsapp.includes(searchLower) ||
          marketName.includes(searchLower)
        );
      });
    }

    // Get total count
    const total = search && filteredBids ? filteredBids.length : await this.bidModel.countDocuments(query);

    // Apply pagination
    let bids;
    if (search && filteredBids) {
      bids = filteredBids.slice(skip, skip + limit);
    } else {
      bids = await bidsQuery.skip(skip).limit(limit).exec();
    }

    // Format data for General Market Records
    const formattedData = bids.map((bid: any) => ({
      id: bid._id.toString(),
      marketName: bid.marketId?.name || '-',
      userName: bid.userId?.name || '-',
      userPhone: bid.userId?.number || bid.userId?.whatsappNumber || '-',
      session: bid.type === 'open' ? 'OPEN' : bid.type === 'close' ? 'CLOSE' : bid.type?.toUpperCase() || '-',
      number: bid.bidTable?.digit || '-',
      amount: bid.totalPoints || 0,
      winAmount: bid.winAmount || 0,
      status: bid.status?.toUpperCase() || 'PENDING',
      createdAt: bid.createdAt || new Date(),
    }));

    return {
      data: formattedData,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get all bids formatted for Starline Market Records (Admin) - only starline bids
  async findAllForStarlineMarketRecords(
    page: number = 1,
    limit: number = 10,
    marketId?: string,
    search?: string,
    status?: string,
  ) {
    const skip = (page - 1) * limit;
    const query: any = {};

    // Only starline market records: has starlineMarketId OR marketType is starline (old bids)
    query.$or = [
      { starlineMarketId: { $exists: true, $ne: null } },
      { marketType: MarketType.STARLINE },
    ];

    if (marketId) {
      query.starlineMarketId = new Types.ObjectId(marketId);
    }

    if (status) {
      query.status = status;
    }

    let bidsQuery = this.bidModel
      .find(query)
      .populate('userId', 'name number whatsappNumber')
      .populate('starlineMarketId', 'name openTime')
      .populate('marketId', 'name openTime')
      .sort({ createdAt: -1 });

    const allBids = search
      ? await this.bidModel
        .find(query)
        .populate('userId', 'name number whatsappNumber')
        .populate('starlineMarketId', 'name openTime')
        .populate('marketId', 'name openTime')
        .sort({ createdAt: -1 })
        .exec()
      : null;

    let filteredBids = allBids;
    if (search && allBids) {
      const searchLower = search.toLowerCase();
      filteredBids = allBids.filter((bid: any) => {
        const userName = bid.userId?.name?.toLowerCase() || '';
        const userNumber = bid.userId?.number?.toLowerCase() || '';
        const userWhatsapp = bid.userId?.whatsappNumber?.toLowerCase() || '';
        const marketName =
          (bid.starlineMarketId as any)?.name?.toLowerCase() ||
          (bid.marketId as any)?.name?.toLowerCase() ||
          '';
        return (
          userName.includes(searchLower) ||
          userNumber.includes(searchLower) ||
          userWhatsapp.includes(searchLower) ||
          marketName.includes(searchLower)
        );
      });
    }

    const total = search && filteredBids ? filteredBids.length : await this.bidModel.countDocuments(query);

    let bids;
    if (search && filteredBids) {
      bids = filteredBids.slice(skip, skip + limit);
    } else {
      bids = await bidsQuery.skip(skip).limit(limit).exec();
    }

    const formattedData = bids.map((bid: any) => ({
      id: bid._id.toString(),
      marketName:
        (bid.starlineMarketId as any)?.name || (bid.marketId as any)?.name || '-',
      userName: bid.userId?.name || '-',
      userPhone: bid.userId?.number || bid.userId?.whatsappNumber || '-',
      session: bid.type === 'open' ? 'OPEN' : bid.type === 'close' ? 'CLOSE' : bid.type?.toUpperCase() || '-',
      number: bid.bidTable?.digit || '-',
      amount: bid.totalPoints || 0,
      winAmount: bid.winAmount || 0,
      status: bid.status?.toUpperCase() || 'PENDING',
      createdAt: bid.createdAt || new Date(),
      marketType: bid.marketType || (bid.starlineMarketId ? 'starline' : 'main'),
    }));

    return {
      data: formattedData,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get data result - aggregated bids by gameType
  async getDataResult(
    marketId?: string,
    gameType?: string,
    sortBy: string = 'bidsNumber',
    date?: string,
    session?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: any[]; pagination: any }> {
    const matchStage: any = {
      // Exclude starline bids - only include main market bids
      $or: [
        { starlineMarketId: null },
        { starlineMarketId: { $exists: false } },
      ],
      marketType: { $ne: MarketType.STARLINE },
    };

    if (marketId) {
      matchStage.marketId = marketId;
    }

    if (gameType) {
      matchStage.gameType = gameType;
    }

    // Date filter
    if (date) {
      // Parse date string (YYYY-MM-DD) and create date range in local timezone
      const dateParts = date.split('-');
      if (dateParts.length === 3) {
        const year = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed
        const day = parseInt(dateParts[2], 10);

        const dateObj = new Date(year, month, day, 0, 0, 0, 0);
        const dateEnd = new Date(year, month, day, 23, 59, 59, 999);

        matchStage.createdAt = {
          $gte: dateObj,
          $lte: dateEnd,
        };
      } else {
        // Fallback to original method if format is different
        const dateObj = new Date(date);
        dateObj.setHours(0, 0, 0, 0);
        const dateEnd = new Date(date);
        dateEnd.setHours(23, 59, 59, 999);
        matchStage.createdAt = {
          $gte: dateObj,
          $lte: dateEnd,
        };
      }
    }

    // Session filter (type: open or close)
    if (session) {
      matchStage.type = session;
    }

    // Group by gameType, type, and bidsNumber (digit) to aggregate totalAmount
    const aggregatedResult = await this.bidModel.aggregate([
      {
        $match: matchStage,
      },
      {
        $group: {
          _id: {
            gameType: '$gameType',
            type: '$type',
            bidsNumber: '$bidTable.digit',
          },
          totalAmount: { $sum: '$totalPoints' },
        },
      },
      {
        $project: {
          _id: 0,
          gameType: '$_id.gameType',
          type: '$_id.type',
          bidsNumber: '$_id.bidsNumber',
          totalAmount: 1,
        },
      },
      {
        $sort: { totalAmount: -1 },
      },
    ]);

    // Group by gameType and type, then create bidData arrays
    // Using a nested structure to avoid key collision issues
    const gameTypeTypeMap = new Map<string, { gameType: string; type: string; bidData: any[] }>();
    const gameTypeRateMap = await this.getGameTypeRateMap();

    aggregatedResult.forEach((item) => {
      const rateCard = gameTypeRateMap[item.gameType];
      const gameTypeName = rateCard?.name || item.gameType;
      const multiplyBy = rateCard?.multiplyBy ?? 1;
      // Use a separator that won't appear in gameType names or type values
      const mapKey = `${gameTypeName}|||${item.type}`;

      if (!gameTypeTypeMap.has(mapKey)) {
        gameTypeTypeMap.set(mapKey, {
          gameType: gameTypeName,
          type: item.type,
          bidData: [],
        });
      }

      gameTypeTypeMap.get(mapKey)!.bidData.push({
        bidsNumber: item.bidsNumber,
        totalAmount: item.totalAmount,
        // Rate Card used to compute the winning price for this digit
        rateCardName: gameTypeName,
        multiplyBy,
        winningPrice: item.totalAmount * multiplyBy,
      });
    });

    // Convert map to array format with gameType and type
    const result = Array.from(gameTypeTypeMap.values());

    // Sort bidData within each gameType. Default to bidsNumber ascending so the
    // sheet reads as a sequential number list; sortBy=totalAmount keeps the old
    // highest-first ordering when explicitly requested.
    result.forEach((item) => {
      if (sortBy === 'totalAmount') {
        item.bidData.sort((a, b) => b.totalAmount - a.totalAmount);
      } else {
        item.bidData.sort((a, b) => {
          const numA = parseInt(a.bidsNumber, 10);
          const numB = parseInt(b.bidsNumber, 10);
          if (Number.isNaN(numA) || Number.isNaN(numB)) {
            return String(a.bidsNumber).localeCompare(String(b.bidsNumber));
          }
          return numA - numB;
        });
      }
    });

    // Get total count (number of gameTypes)
    const total = result.length;
    const totalPages = Math.ceil(total / limit);
    const skip = (page - 1) * limit;

    // Apply pagination
    const paginatedResult = result.slice(skip, skip + limit);

    return {
      data: paginatedResult,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  // Get starline data result - aggregated bids by gameType for starline markets
  async getStarlineDataResult(
    starlineMarketId?: string,
    gameType?: string,
    sortBy: string = 'totalAmount',
    date?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: any[]; pagination: any }> {
    const matchStage: any = {
      // Only include starline bids
      $or: [
        { starlineMarketId: { $exists: true, $ne: null } },
        { marketType: MarketType.STARLINE },
      ],
    };

    if (starlineMarketId) {
      matchStage.starlineMarketId = new Types.ObjectId(starlineMarketId);
    }

    if (gameType) {
      matchStage.gameType = gameType;
    }

    // Date filter
    if (date) {
      // Parse date string (YYYY-MM-DD) and create date range in local timezone
      const dateParts = date.split('-');
      if (dateParts.length === 3) {
        const year = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed
        const day = parseInt(dateParts[2], 10);

        const dateObj = new Date(year, month, day, 0, 0, 0, 0);
        const dateEnd = new Date(year, month, day, 23, 59, 59, 999);

        matchStage.createdAt = {
          $gte: dateObj,
          $lte: dateEnd,
        };
      } else {
        // Fallback to original method if format is different
        const dateObj = new Date(date);
        dateObj.setHours(0, 0, 0, 0);
        const dateEnd = new Date(date);
        dateEnd.setHours(23, 59, 59, 999);
        matchStage.createdAt = {
          $gte: dateObj,
          $lte: dateEnd,
        };
      }
    }

    // Group by gameType and bidsNumber (digit) to aggregate totalAmount
    // Note: Starline markets don't have session (open/close), so we don't group by type
    const aggregatedResult = await this.bidModel.aggregate([
      {
        $match: matchStage,
      },
      {
        $group: {
          _id: {
            gameType: '$gameType',
            bidsNumber: '$bidTable.digit',
          },
          totalAmount: { $sum: '$totalPoints' },
          bidCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          gameType: '$_id.gameType',
          bidsNumber: '$_id.bidsNumber',
          totalAmount: 1,
          bidCount: 1,
        },
      },
      {
        $sort: { totalAmount: -1 },
      },
    ]);

    // Group by gameType, then create bidData arrays
    const gameTypeMap = new Map<string, { gameType: string; bidData: any[] }>();
    const gameTypeNameMap = await this.getStarlineGameTypeNameMap();

    aggregatedResult.forEach((item) => {
      const gameTypeName = gameTypeNameMap[item.gameType] || item.gameType;

      if (!gameTypeMap.has(gameTypeName)) {
        gameTypeMap.set(gameTypeName, {
          gameType: gameTypeName,
          bidData: [],
        });
      }

      gameTypeMap.get(gameTypeName)!.bidData.push({
        bidsNumber: item.bidsNumber,
        totalAmount: item.totalAmount,
        bidCount: item.bidCount,
      });
    });

    // Convert map to array format with gameType
    const result = Array.from(gameTypeMap.values());

    // Sort bidData within each gameType by totalAmount (descending)
    result.forEach((item) => {
      item.bidData.sort((a, b) => b.totalAmount - a.totalAmount);
    });

    // Get total count (number of gameTypes)
    const total = result.length;
    const totalPages = Math.ceil(total / limit);
    const skip = (page - 1) * limit;

    // Apply pagination
    const paginatedResult = result.slice(skip, skip + limit);

    return {
      data: paginatedResult,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  // Get bid records by digit and type (for bid record list page)
  async getBidRecordsByDigitAndType(
    digit: string,
    type: string,
    marketId?: string,
    date?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: any[]; pagination: any }> {
    const matchStage: any = {
      'bidTable.digit': digit,
      type: type,
    };

    // Add market filter
    if (marketId) {
      matchStage.marketId = new Types.ObjectId(marketId);
    }

    // Add date filter
    if (date) {
      // Parse date string (YYYY-MM-DD) and create date range in local timezone
      const dateParts = date.split('-');
      if (dateParts.length === 3) {
        const year = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed
        const day = parseInt(dateParts[2], 10);

        const dateObj = new Date(year, month, day, 0, 0, 0, 0);
        const dateEnd = new Date(year, month, day, 23, 59, 59, 999);

        matchStage.createdAt = {
          $gte: dateObj,
          $lte: dateEnd,
        };
      } else {
        // Fallback to original method if format is different
        const dateObj = new Date(date);
        dateObj.setHours(0, 0, 0, 0);
        const dateEnd = new Date(date);
        dateEnd.setHours(23, 59, 59, 999);
        matchStage.createdAt = {
          $gte: dateObj,
          $lte: dateEnd,
        };
      }
    }

    // Get total count
    const total = await this.bidModel.countDocuments(matchStage);
    const skip = (page - 1) * limit;

    // Fetch bids with pagination and populate user and market data
    const bids = await this.bidModel
      .find(matchStage)
      .populate('userId', 'name number')
      .populate('marketId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const gameTypeRateMap = await this.getGameTypeRateMap();

    // Transform data to match frontend format
    const data = bids.map((bid: any) => {
      // Handle bidTable - it can be an array or single object
      const bidTableArray = Array.isArray(bid.bidTable) ? bid.bidTable : [bid.bidTable].filter(Boolean);
      const bidTableItem = bidTableArray.find((item: any) => item?.digit === digit) || bidTableArray[0];

      // Handle populated fields
      const userId = bid.userId as any;
      const marketId = bid.marketId as any;

      return {
        id: bid._id?.toString() || '',
        _id: bid._id?.toString() || '',
        userId: userId?._id?.toString() || userId?.toString() || '',
        marketName: marketId?.name || 'N/A',
        userName: userId?.name || 'N/A',
        session: bid.type || 'N/A',
        game: gameTypeRateMap[bid.gameType]?.name || bid.gameType,
        number: bidTableItem?.digit || 'N/A',
        amount: bidTableItem?.bid || bid.totalPoints || 0,
        winAmount: bid.winAmount || 0,
        createdAt: bid.createdAt ? new Date(bid.createdAt).toISOString() : 'N/A',
        mobile: userId?.number || 'N/A',
        gameType: bid.gameType,
        status: bid.status,
      };
    });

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

  // Build a gameType -> Rate Card lookup (main markets) so labels and winning-price
  // calculations shown to admins/users always reflect the Rate Card's configured
  // name/multiplier rather than a hardcoded string.
  private async getGameTypeRateMap(): Promise<Record<string, { name: string; multiplyBy: number }>> {
    const rateCards = await this.gameTypeRateService.findAll();
    const rateMap: Record<string, { name: string; multiplyBy: number }> = {};
    rateCards.forEach((rateCard) => {
      if (rateCard.gameType) {
        rateMap[rateCard.gameType] = {
          name: rateCard.name,
          multiplyBy: rateCard.multiplyBy,
        };
      }
    });

    // Apply aliases so gameTypes without their own Rate Card fall back to the
    // rate/name of the game type they are priced like
    Object.entries(GAME_TYPE_RATE_ALIASES).forEach(([aliasType, targetType]) => {
      if (rateMap[targetType]) {
        rateMap[aliasType] = rateMap[targetType];
      }
    });

    return rateMap;
  }

  // Same as above but for Starline Rate Cards
  private async getStarlineGameTypeNameMap(): Promise<Record<string, string>> {
    const rateCards = await this.starlineGameTypeRateService.findAll();
    const nameMap: Record<string, string> = {};
    rateCards.forEach((rateCard) => {
      if (rateCard.gameType) {
        nameMap[rateCard.gameType] = rateCard.name;
      }
    });
    return nameMap;
  }

  // Get profit bids - calculate total amount, win amount and profits
  // Total Amount = Sum of ALL bids placed (all statuses)
  // Total Win Amount = Sum of WON bids' winAmount
  // Profit = Total Amount - Total Win Amount
  async getProfitBids(period?: string, marketId?: string, date?: string): Promise<{
    totalAmount: number;
    winAmount: number;
    profits: number;
  }> {
    // Date filter for both queries
    const dateFilter: any = {};

    // If specific date is provided, use it (takes priority over period)
    if (date) {
      // Parse date string (YYYY-MM-DD) and create date range in local timezone
      const dateParts = date.split('-');
      if (dateParts.length === 3) {
        const year = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed
        const day = parseInt(dateParts[2], 10);

        const dateObj = new Date(year, month, day, 0, 0, 0, 0);
        const dateEnd = new Date(year, month, day, 23, 59, 59, 999);

        dateFilter.createdAt = {
          $gte: dateObj,
          $lte: dateEnd,
        };
      } else {
        // Fallback to original method if format is different
        const dateObj = new Date(date);
        dateObj.setHours(0, 0, 0, 0);
        const dateEnd = new Date(date);
        dateEnd.setHours(23, 59, 59, 999);
        dateFilter.createdAt = {
          $gte: dateObj,
          $lte: dateEnd,
        };
      }
    } else if (period) {
      // Otherwise use period filter
      const dateRange = this.getDateRangeForPeriod(period);
      if (dateRange) {
        dateFilter.createdAt = {
          $gte: dateRange.start,
          $lte: dateRange.end,
        };
      }
    }

    // Market ID filter
    if (marketId) {
      dateFilter.marketId = marketId;
    } else {
      console.log('getProfitBids - No marketId filter applied');
    }

    // 1. Calculate Total Amount - Sum of ALL bids (all statuses: pending, won, lost, cancelled)
    const totalAmountMatchStage: any = { ...dateFilter };
    console.log('Total Amount Match Stage:', JSON.stringify(totalAmountMatchStage, null, 2));
    const totalAmountResult = await this.bidModel.aggregate([
      {
        $match: totalAmountMatchStage,
      },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$totalPoints' },
        },
      },
      {
        $project: {
          _id: 0,
          totalAmount: { $ifNull: ['$totalAmount', 0] },
        },
      },
    ]);

    // 2. Calculate Total Win Amount - Sum of WON bids' winAmount only
    const winAmountMatchStage: any = {
      status: BidStatus.WON,
      ...dateFilter, // This already includes marketId if provided
    };
    console.log('Win Amount Match Stage:', JSON.stringify(winAmountMatchStage, null, 2));
    const winAmountResult = await this.bidModel.aggregate([
      {
        $match: winAmountMatchStage,
      },
      {
        $group: {
          _id: null,
          winAmount: { $sum: '$winAmount' },
        },
      },
      {
        $project: {
          _id: 0,
          winAmount: { $ifNull: ['$winAmount', 0] },
        },
      },
    ]);

    const totalAmount = totalAmountResult[0]?.totalAmount || 0;
    const winAmount = winAmountResult[0]?.winAmount || 0;

    // Profit = Total Amount (all bids) - Total Win Amount (won bids)
    const profits = totalAmount - winAmount;

    return {
      totalAmount,
      winAmount,
      profits,
    };
  }

  // Get yearly profit bids - month-wise breakdown for each year
  // Total Amount = Sum of ALL bids (all statuses) grouped by year and month
  // Total Win Amount = Sum of WON bids' winAmount grouped by year and month
  // Profit = Total Amount - Total Win Amount
  async getYearlyProfitBids(year?: number, marketId?: string, date?: string): Promise<{
    categories: string[];
    series: Array<{
      year: string;
      data: Array<{
        name: string;
        data: number[];
      }>;
    }>;
  }> {
    // Date filter for both queries
    const dateFilter: any = {};

    // If a specific date is provided, it takes priority over the year filter
    if (date) {
      const dateParts = date.split('-');
      if (dateParts.length === 3) {
        const dYear = parseInt(dateParts[0], 10);
        const dMonth = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed
        const dDay = parseInt(dateParts[2], 10);

        const dateStart = new Date(dYear, dMonth, dDay, 0, 0, 0, 0);
        const dateEnd = new Date(dYear, dMonth, dDay, 23, 59, 59, 999);

        dateFilter.createdAt = {
          $gte: dateStart,
          $lte: dateEnd,
        };
      } else {
        const dateStart = new Date(date);
        dateStart.setHours(0, 0, 0, 0);
        const dateEnd = new Date(date);
        dateEnd.setHours(23, 59, 59, 999);
        dateFilter.createdAt = {
          $gte: dateStart,
          $lte: dateEnd,
        };
      }
    } else if (year) {
      const yearStart = new Date(year, 0, 1);
      yearStart.setHours(0, 0, 0, 0);
      const yearEnd = new Date(year, 11, 31);
      yearEnd.setHours(23, 59, 59, 999);
      dateFilter.createdAt = {
        $gte: yearStart,
        $lte: yearEnd,
      };
    }

    // Market ID filter
    if (marketId) {
      dateFilter.marketId = marketId;
    }

    // 1. Calculate Total Amount - Sum of ALL bids (all statuses) grouped by year and month
    const totalAmountResult = await this.bidModel.aggregate([
      {
        $match: dateFilter,
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          totalAmount: { $sum: '$totalPoints' },
        },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          totalAmount: { $ifNull: ['$totalAmount', 0] },
        },
      },
      {
        $sort: { year: 1, month: 1 },
      },
    ]);

    // 2. Calculate Total Win Amount - Sum of WON bids' winAmount grouped by year and month
    const winAmountMatchStage: any = {
      status: BidStatus.WON,
      ...dateFilter, // This already includes marketId if provided
    };

    const winAmountResult = await this.bidModel.aggregate([
      {
        $match: winAmountMatchStage,
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          winAmount: { $sum: '$winAmount' },
        },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          winAmount: { $ifNull: ['$winAmount', 0] },
        },
      },
      {
        $sort: { year: 1, month: 1 },
      },
    ]);

    // Combine results by year and month
    const resultMap = new Map<string, { totalAmount: number; winAmount: number }>();

    // Add all total amounts
    totalAmountResult.forEach((item) => {
      const key = `${item.year}-${item.month}`;
      resultMap.set(key, {
        totalAmount: item.totalAmount,
        winAmount: 0,
      });
    });

    // Add win amounts (merge with existing entries)
    winAmountResult.forEach((item) => {
      const key = `${item.year}-${item.month}`;
      const existing = resultMap.get(key) || { totalAmount: 0, winAmount: 0 };
      existing.winAmount = item.winAmount;
      resultMap.set(key, existing);
    });

    // Convert to array format
    const result = Array.from(resultMap.entries()).map(([key, value]) => {
      const [year, month] = key.split('-').map(Number);
      return {
        year,
        month,
        totalAmount: value.totalAmount,
        winAmount: value.winAmount,
        profits: value.totalAmount - value.winAmount,
      };
    });

    // Group by year
    const yearMap = new Map<number, Map<number, { totalAmount: number; winAmount: number; profits: number }>>();

    result.forEach((item) => {
      const year = item.year;
      const month = item.month;

      if (!yearMap.has(year)) {
        yearMap.set(year, new Map());
      }

      const monthMap = yearMap.get(year)!;
      monthMap.set(month, {
        totalAmount: item.totalAmount,
        winAmount: item.winAmount,
        profits: item.profits,
      });
    });

    // Convert to the format expected by YearlySalesGraph
    const categories = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const series: Array<{
      year: string;
      data: Array<{
        name: string;
        data: number[];
      }>;
    }> = [];

    // Sort years
    const sortedYears = Array.from(yearMap.keys()).sort();

    sortedYears.forEach((year) => {
      const monthMap = yearMap.get(year)!;
      const totalAmountData: number[] = [];
      const winAmountData: number[] = [];
      const profitData: number[] = [];

      // Fill data for all 12 months (0 for months with no data)
      for (let month = 1; month <= 12; month++) {
        const monthData = monthMap.get(month);
        totalAmountData.push(monthData?.totalAmount || 0);
        winAmountData.push(monthData?.winAmount || 0);
        profitData.push(monthData?.profits || 0);
      }

      series.push({
        year: year.toString(),
        data: [
          { name: 'Total Amount', data: totalAmountData },
          { name: 'Total Win Amount', data: winAmountData },
          { name: 'Profit', data: profitData },
        ],
      });
    });

    // If no data found, return current year with all zeros
    if (series.length === 0) {
      const currentYear = new Date().getFullYear();
      const zeroData = new Array(12).fill(0);
      series.push({
        year: currentYear.toString(),
        data: [
          { name: 'Total Amount', data: zeroData },
          { name: 'Total Win Amount', data: zeroData },
          { name: 'Profit', data: zeroData },
        ],
      });
    }

    return {
      categories,
      series,
    };
  }

  // Helper method to get date range based on period
  private getDateRangeForPeriod(period: string): { start: Date; end: Date } | null {
    const now = new Date();
    let start: Date;
    let end: Date = new Date(now);
    end.setHours(23, 59, 59, 999);

    switch (period.toLowerCase()) {
      case 'today':
        start = new Date(now);
        start.setHours(0, 0, 0, 0);
        break;

      case 'yesterday':
        start = new Date(now);
        start.setDate(now.getDate() - 1);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setDate(now.getDate() - 1);
        end.setHours(23, 59, 59, 999);
        break;

      case 'lastweek':
        start = new Date(now);
        start.setDate(now.getDate() - 7);
        start.setHours(0, 0, 0, 0);
        break;

      case 'lastmonth':
        start = new Date(now);
        start.setMonth(now.getMonth() - 1);
        start.setHours(0, 0, 0, 0);
        break;

      case 'allyear':
      case 'all year':
        start = new Date(now.getFullYear(), 0, 1); // January 1st of current year
        start.setHours(0, 0, 0, 0);
        break;

      default:
        return null; // No date filter for invalid period
    }

    return { start, end };
  }

  // Helper method to get current time in minutes
  private getCurrentTimeInMinutes(date: Date): number {
    return date.getHours() * 60 + date.getMinutes();
  }
}

