import { BadRequestException, Inject, Injectable, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AmountService } from '../firebase/amount.service';
import { Bid, BidDocument, BidStatus, BidType, GameType } from '../../bids/bid.schema';
import { GameTypeRateService } from '../../game-type-rates/game-type-rate.service';
import { MarketResultService } from '../../markets/market-result.service';
import { NotificationService } from '../../notifications/notification.service';
import { BalanceLedger, BalanceLedgerDocument, TransactionType } from '../../users/balance-ledger.schema';
import { UserService } from '../../users/user.service';

@Injectable()
export class WinnerCalculatorService {
  constructor(
    @InjectModel(Bid.name) private bidModel: Model<BidDocument>,
    @InjectModel(BalanceLedger.name) private balanceLedgerModel: Model<BalanceLedgerDocument>,
    @Inject(forwardRef(() => MarketResultService))
    private marketResultService: MarketResultService,
    private gameTypeRateService: GameTypeRateService,
    private userService: UserService,
    @Inject(forwardRef(() => NotificationService))
    private notificationService: NotificationService,
    private amountService: AmountService,
  ) { }


  async winnerOpenSingleDigitCalculator(marketId: string, date: string) {
    return this.calculateSingleDigitWinners({
      marketId,
      date,
      bidType: BidType.OPEN,
      digitField: 'openDigit',
    });
  }

  async winnerCloseSingleDigitCalculator(marketId: string, date: string) {
    return this.calculateSingleDigitWinners({
      marketId,
      date,
      bidType: BidType.CLOSE,
      digitField: 'closeDigit',
    });
  }

  async winnerOpenPanaCalculator(marketId: string, date: string) {
    return this.calculatePanaWinners({
      marketId,
      date,
      bidType: BidType.OPEN,
      panaField: 'openPana',
    });
  }

  async winnerClosePanaCalculator(marketId: string, date: string) {
    return this.calculatePanaWinners({
      marketId,
      date,
      bidType: BidType.CLOSE,
      panaField: 'closePana',
    });
  }

  async winnerJodiDigitCalculator(marketId: string, date: string) {
    return this.calculateJodiDigitWinners({
      marketId,
      date,
    });
  }

  async fullSangamWinnerCalculator(marketId: string, date: string) {
    return this.calculateFullSangamWinners({
      marketId,
      date,
    });
  }

  async halfSangamAWinnerCalculator(marketId: string, date: string) {
    return this.calculateHalfSangamAWinners({
      marketId,
      date,
    });
  }

  async halfSangamBWinnerCalculator(marketId: string, date: string) {
    return this.calculateHalfSangamBWinners({
      marketId,
      date,
    });
  }

  private async calculateSingleDigitWinners(params: {
    marketId: string;
    date: string;
    bidType: BidType.OPEN | BidType.CLOSE;
    digitField: 'openDigit' | 'closeDigit';
  }) {
    const { marketId, date, bidType, digitField } = params;

    if (!marketId) {
      throw new BadRequestException('marketId is required');
    }
    if (!date) {
      throw new BadRequestException('date is required');
    }

    // Normalize date & get day range
    const { filterDate, endOfDay, formattedDate } = await this.parseDateRange(date);

    // Fetch market result
    const marketResults = await this.marketResultService.findAll(
      {
        marketsId: marketId,
        date: formattedDate,
      },
      1,
      1000,
    );

    if (!marketResults.data || marketResults.data.length === 0) {
      throw new BadRequestException('No market results found for the given date and market');
    }

    const marketResult = marketResults.data[0] as any;

    if (marketResult[digitField] === undefined || marketResult[digitField] === null) {
      throw new BadRequestException(
        `${digitField === 'openDigit' ? 'Open' : 'Close'} digit not found in market result`,
      );
    }

    const winningDigit = String(marketResult[digitField]);

    // Fetch all pending SINGLE_DIGIT bids for this market & date & type
    const bids = await this.bidModel
      .find({
        status: BidStatus.PENDING,
        gameType: GameType.SINGLE_DIGIT,
        type: bidType,
        marketId,
        createdAt: {
          $gte: filterDate,
          $lte: endOfDay,
        },
      })
      .populate('marketId', 'name')
      .exec();

    if (!bids.length) {
      return {
        updated: 0,
        winners: 0,
        losers: 0,
        totalWinAmount: 0,
        message: 'No pending bids found for the given criteria',
      };
    }

    // Get game type rate for SINGLE_DIGIT
    const gameTypeRate = await this.gameTypeRateService.findByName(GameType.SINGLE_DIGIT, 'General');
    if (!gameTypeRate) {
      throw new BadRequestException('Game type rate for Single Digit not found');
    }

    const multiplyBy = gameTypeRate.multiplyBy;

    const updatedWinningBids: BidDocument[] = [];
    const updatedLosingBids: BidDocument[] = [];

    // Process bids sequentially (for safety with balances). If needed, can batch/parallelize.
    for (const bid of bids) {
      const isWinner = String(bid.bidTable.digit) === winningDigit;

      if (isWinner) {
        try {
          const user = await this.userService.findById(new Types.ObjectId(bid.userId).toString());
          if (!user) {
            console.error(`User not found for bid ${bid._id}`);
            continue;
          }

          const bidAmount = bid.bidTable.bid;
          const winAmount = bidAmount * multiplyBy;

          const userIdStr = user._id.toString();
          const previousBalance = await this.amountService.getBalance(userIdStr);
          const newBalance = await this.amountService.addBalance(userIdStr, winAmount);

          // Update bid
          bid.status = BidStatus.WON;
          bid.winAmount = winAmount;
          const updatedBid = await bid.save();
          updatedWinningBids.push(updatedBid);

          // Ledger entry
          const ledgerEntry = new this.balanceLedgerModel({
            userId: user._id,
            particulars: TransactionType.WIN_AMOUNT,
            debit: 0,
            credit: winAmount,
            balance: newBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Win amount for ${GameType.SINGLE_DIGIT} - Digit: ${bid.bidTable.digit
              } - Market: ${(bid.marketId as any)?.name || 'Unknown'}`,
          });
          await ledgerEntry.save();

          // Send winner notification
          const marketName = (bid.marketId as any)?.name || 'Market';
          await this.sendWinnerNotification(user._id.toString(), user.name || 'User', marketName);
        } catch (error) {
          console.error(`Error updating winning bid ${bid._id}:`, error);
        }
      } else {
        try {
          bid.status = BidStatus.LOST;
          bid.winAmount = 0;
          const updatedBid = await bid.save();
          updatedLosingBids.push(updatedBid);
        } catch (error) {
          console.error(`Error updating losing bid ${bid._id}:`, error);
        }
      }
    }

    const totalWinAmount = updatedWinningBids.reduce((sum, bid) => sum + (bid.winAmount || 0), 0);

    return {
      updated: updatedWinningBids.length + updatedLosingBids.length,
      winners: updatedWinningBids.length,
      losers: updatedLosingBids.length,
      totalWinAmount,
      message: `Updated ${updatedWinningBids.length} winning bids and ${updatedLosingBids.length} losing bids successfully`,
    };
  }

  private async calculatePanaWinners(params: {
    marketId: string;
    date: string;
    bidType: BidType.OPEN | BidType.CLOSE;
    panaField: 'openPana' | 'closePana';
  }) {
    const { marketId, date, bidType, panaField } = params;

    if (!marketId) {
      throw new BadRequestException('marketId is required');
    }
    if (!date) {
      throw new BadRequestException('date is required');
    }

    // Normalize date & get day range
    const { filterDate, endOfDay, formattedDate } = await this.parseDateRange(date);

    // Fetch market result
    const marketResults = await this.marketResultService.findAll(
      {
        marketsId: marketId,
        date: formattedDate,
      },
      1,
      1000,
    );

    if (!marketResults.data || marketResults.data.length === 0) {
      throw new BadRequestException('No market results found for the given date and market');
    }

    const marketResult = marketResults.data[0] as any;

    if (marketResult[panaField] === undefined || marketResult[panaField] === null) {
      throw new BadRequestException(
        `${panaField === 'openPana' ? 'Open' : 'Close'} pana not found in market result`,
      );
    }

    const winningPana = String(marketResult[panaField]).padStart(3, '0');

    // Fetch all pending bids for SINGLE_PANA, DOUBLE_PANA, and TRIPLE_PANA
    const bids = await this.bidModel
      .find({
        status: BidStatus.PENDING,
        gameType: {
          $in: [GameType.SINGLE_PANA, GameType.DOUBLE_PANA, GameType.TRIPLE_PANA, GameType.SP_MOTOR, GameType.DP_MOTOR, GameType.TP_MOTOR],
        },
        type: bidType,
        marketId,
        createdAt: {
          $gte: filterDate,
          $lte: endOfDay,
        },
      })
      .populate('marketId', 'name')
      .exec();

    if (!bids.length) {
      return {
        updated: 0,
        winners: 0,
        losers: 0,
        totalWinAmount: 0,
        message: 'No pending bids found for the given criteria',
      };
    }

    // Get game type rates for all three pana types
    const [singlePanaRate, doublePanaRate, triplePanaRate] = await Promise.all([
      this.gameTypeRateService.findByName(GameType.SINGLE_PANA, 'General'),
      this.gameTypeRateService.findByName(GameType.DOUBLE_PANA, 'General'),
      this.gameTypeRateService.findByName(GameType.TRIPLE_PANA, 'General'),
    ]);

    if (!singlePanaRate) {
      throw new BadRequestException('Game type rate for Single Pana not found');
    }
    if (!doublePanaRate) {
      throw new BadRequestException('Game type rate for Double Pana not found');
    }
    if (!triplePanaRate) {
      throw new BadRequestException('Game type rate for Triple Pana not found');
    }

    const updatedWinningBids: BidDocument[] = [];
    const updatedLosingBids: BidDocument[] = [];

    // Process bids sequentially (for safety with balances). If needed, can batch/parallelize.
    for (const bid of bids) {
      const bidPana = String(bid.bidTable.digit).padStart(3, '0');
      const isWinner = bidPana === winningPana;

      // Get the appropriate multiplyBy based on game type
      let multiplyBy: number;
      let gameTypeName: string;

      if (bid.gameType === GameType.SINGLE_PANA || bid.gameType === GameType.SP_MOTOR) {
        multiplyBy = singlePanaRate.multiplyBy;
        gameTypeName = GameType.SINGLE_PANA;
      } else if (bid.gameType === GameType.DOUBLE_PANA || bid.gameType === GameType.DP_MOTOR) {
        multiplyBy = doublePanaRate.multiplyBy;
        gameTypeName = GameType.DOUBLE_PANA;
      } else if (bid.gameType === GameType.TRIPLE_PANA || bid.gameType === GameType.TP_MOTOR) {
        multiplyBy = triplePanaRate.multiplyBy;
        gameTypeName = GameType.TRIPLE_PANA;
      } else {
        console.error(`Unknown game type for bid ${bid._id}: ${bid.gameType}`);
        continue;
      }


      if (isWinner) {
        try {
          const user = await this.userService.findById(new Types.ObjectId(bid.userId).toString());
          if (!user) {
            console.error(`User not found for bid ${bid._id}`);
            continue;
          }

          const bidAmount = bid.bidTable.bid;
          const winAmount = bidAmount * multiplyBy;

          const userIdStr = user._id.toString();
          const previousBalance = await this.amountService.getBalance(userIdStr);
          const newBalance = await this.amountService.addBalance(userIdStr, winAmount);

          // Update bid
          bid.status = BidStatus.WON;
          bid.winAmount = winAmount;
          const updatedBid = await bid.save();
          updatedWinningBids.push(updatedBid);

          // Ledger entry
          const ledgerEntry = new this.balanceLedgerModel({
            userId: user._id,
            particulars: TransactionType.WIN_AMOUNT,
            debit: 0,
            credit: winAmount,
            balance: newBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Win amount for ${gameTypeName} - Pana: ${bid.bidTable.digit
              } - Market: ${(bid.marketId as any)?.name || 'Unknown'}`,
          });
          await ledgerEntry.save();

          // Send winner notification
          const marketName = (bid.marketId as any)?.name || 'Market';
          await this.sendWinnerNotification(user._id.toString(), user.name || 'User', marketName);
        } catch (error) {
          console.error(`Error updating winning bid ${bid._id}:`, error);
        }
      } else {
        try {
          bid.status = BidStatus.LOST;
          bid.winAmount = 0;
          const updatedBid = await bid.save();
          updatedLosingBids.push(updatedBid);
        } catch (error) {
          console.error(`Error updating losing bid ${bid._id}:`, error);
        }
      }
    }

    const totalWinAmount = updatedWinningBids.reduce((sum, bid) => sum + (bid.winAmount || 0), 0);

    return {
      updated: updatedWinningBids.length + updatedLosingBids.length,
      winners: updatedWinningBids.length,
      losers: updatedLosingBids.length,
      totalWinAmount,
      message: `Updated ${updatedWinningBids.length} winning bids and ${updatedLosingBids.length} losing bids successfully`,
    };
  }

  private async calculateJodiDigitWinners(params: {
    marketId: string;
    date: string;
  }) {
    const { marketId, date } = params;

    if (!marketId) {
      throw new BadRequestException('marketId is required');
    }
    if (!date) {
      throw new BadRequestException('date is required');
    }

    // Normalize date & get day range
    const { filterDate, endOfDay, formattedDate } = await this.parseDateRange(date);

    // Fetch market result
    const marketResults = await this.marketResultService.findAll(
      {
        marketsId: marketId,
        date: formattedDate,
      },
      1,
      1000,
    );

    if (!marketResults.data || marketResults.data.length === 0) {
      throw new BadRequestException('No market results found for the given date and market');
    }

    const marketResult = marketResults.data[0] as any;

    const marketResultJodiDigit = `${marketResult.openDigit}${marketResult.closeDigit}`;

    if (marketResultJodiDigit === undefined || marketResultJodiDigit === null) {
      throw new BadRequestException('Jodi digit not found in market result');
    }

    // Fetch all pending JODI_DIGIT bids for this market & date (both OPEN and CLOSE)
    const bids = await this.bidModel
      .find({
        status: BidStatus.PENDING,
        gameType: GameType.JODI_DIGIT,
        marketId,
        createdAt: {
          $gte: filterDate,
          $lte: endOfDay,
        },
      })
      .populate('marketId', 'name')
      .exec();

    if (!bids.length) {
      return {
        updated: 0,
        winners: 0,
        losers: 0,
        totalWinAmount: 0,
        message: 'No pending bids found for the given criteria',
      };
    }

    // Get game type rate for DOUBLE_PANA
    const gameTypeRate = await this.gameTypeRateService.findByName(GameType.JODI_DIGIT, 'General');
    if (!gameTypeRate) {
      throw new BadRequestException('Game type rate for Double Pana not found');
    }

    const multiplyBy = gameTypeRate.multiplyBy;

    const updatedWinningBids: BidDocument[] = [];
    const updatedLosingBids: BidDocument[] = [];

    // Process bids sequentially (for safety with balances). If needed, can batch/parallelize.
    for (const bid of bids) {
      // Extract last 2 digits from bid pana
      const bidDoubleDigit = bid.bidTable.digit;

      // Check if bid double digit matches any winning double digit
      const isWinner = marketResultJodiDigit === bidDoubleDigit;


      if (isWinner) {
        try {
          const user = await this.userService.findById(new Types.ObjectId(bid.userId).toString());
          if (!user) {
            console.error(`User not found for bid ${bid._id}`);
            continue;
          }

          const bidAmount = bid.bidTable.bid;
          const winAmount = bidAmount * multiplyBy;

          const userIdStr = user._id.toString();
          const previousBalance = await this.amountService.getBalance(userIdStr);
          const newBalance = await this.amountService.addBalance(userIdStr, winAmount);

          // Update bid
          bid.status = BidStatus.WON;
          bid.winAmount = winAmount;
          const updatedBid = await bid.save();
          updatedWinningBids.push(updatedBid);

          // Ledger entry
          const ledgerEntry = new this.balanceLedgerModel({
            userId: user._id,
            particulars: TransactionType.WIN_AMOUNT,
            debit: 0,
            credit: winAmount,
            balance: newBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Win amount for ${GameType.DOUBLE_PANA} - Double Digit: ${bidDoubleDigit
              } - Market: ${(bid.marketId as any)?.name || 'Unknown'}`,
          });
          await ledgerEntry.save();

          // Send winner notification
          const marketName = (bid.marketId as any)?.name || 'Market';
          await this.sendWinnerNotification(user._id.toString(), user.name || 'User', marketName);
        } catch (error) {
          console.error(`Error updating winning bid ${bid._id}:`, error);
        }
      } else {
        try {
          bid.status = BidStatus.LOST;
          bid.winAmount = 0;
          const updatedBid = await bid.save();
          updatedLosingBids.push(updatedBid);
        } catch (error) {
          console.error(`Error updating losing bid ${bid._id}:`, error);
        }
      }
    }

    const totalWinAmount = updatedWinningBids.reduce((sum, bid) => sum + (bid.winAmount || 0), 0);

    return {
      updated: updatedWinningBids.length + updatedLosingBids.length,
      winners: updatedWinningBids.length,
      losers: updatedLosingBids.length,
      totalWinAmount,
      message: `Updated ${updatedWinningBids.length} winning bids and ${updatedLosingBids.length} losing bids successfully`,
    };
  }

  private async calculateFullSangamWinners(params: {
    marketId: string;
    date: string;
  }) {
    const { marketId, date } = params;

    if (!marketId) {
      throw new BadRequestException('marketId is required');
    }
    if (!date) {
      throw new BadRequestException('date is required');
    }

    // Normalize date & get day range
    const { filterDate, endOfDay, formattedDate } = await this.parseDateRange(date);

    // Fetch market result
    const marketResults = await this.marketResultService.findAll(
      {
        marketsId: marketId,
        date: formattedDate,
      },
      1,
      1000,
    );

    if (!marketResults.data || marketResults.data.length === 0) {
      throw new BadRequestException('No market results found for the given date and market');
    }

    const marketResult = marketResults.data[0] as any;

    if (marketResult.openPana === undefined || marketResult.openPana === null) {
      throw new BadRequestException('Open pana not found in market result');
    }

    if (marketResult.closePana === undefined || marketResult.closePana === null) {
      throw new BadRequestException('Close pana not found in market result');
    }

    // Format winning sangam as "openPana-closePana" (e.g., "123-456")
    const winningOpenPana = String(marketResult.openPana).padStart(3, '0');
    const winningClosePana = String(marketResult.closePana).padStart(3, '0');
    const winningSangam = `${winningOpenPana}-${winningClosePana}`;

    // Fetch all pending FULL_SANGAM bids for this market & date
    const bids = await this.bidModel
      .find({
        status: BidStatus.PENDING,
        gameType: GameType.FULL_SANGAM,
        marketId,
        createdAt: {
          $gte: filterDate,
          $lte: endOfDay,
        },
      })
      .populate('marketId', 'name')
      .exec();

    if (!bids.length) {
      return {
        updated: 0,
        winners: 0,
        losers: 0,
        totalWinAmount: 0,
        message: 'No pending bids found for the given criteria',
      };
    }

    // Get game type rate for FULL_SANGAM
    const gameTypeRate = await this.gameTypeRateService.findByName(GameType.FULL_SANGAM, 'General');
    if (!gameTypeRate) {
      throw new BadRequestException('Game type rate for Full Sangam not found');
    }

    const multiplyBy = gameTypeRate.multiplyBy;

    const updatedWinningBids: BidDocument[] = [];
    const updatedLosingBids: BidDocument[] = [];

    // Process bids sequentially (for safety with balances). If needed, can batch/parallelize.
    for (const bid of bids) {
      // Bid digit is in format "openPana-closePana" (e.g., "123-456")
      const bidSangam = bid.bidTable.digit;
      const isWinner = bidSangam === winningSangam;

      if (isWinner) {
        try {
          const user = await this.userService.findById(new Types.ObjectId(bid.userId).toString());
          if (!user) {
            console.error(`User not found for bid ${bid._id}`);
            continue;
          }

          const bidAmount = bid.bidTable.bid;
          const winAmount = bidAmount * multiplyBy;

          const userIdStr = user._id.toString();
          const previousBalance = await this.amountService.getBalance(userIdStr);
          const newBalance = await this.amountService.addBalance(userIdStr, winAmount);

          // Update bid
          bid.status = BidStatus.WON;
          bid.winAmount = winAmount;
          const updatedBid = await bid.save();
          updatedWinningBids.push(updatedBid);

          // Ledger entry
          const ledgerEntry = new this.balanceLedgerModel({
            userId: user._id,
            particulars: TransactionType.WIN_AMOUNT,
            debit: 0,
            credit: winAmount,
            balance: newBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Win amount for ${GameType.FULL_SANGAM} - Sangam: ${bidSangam} - Market: ${(bid.marketId as any)?.name || 'Unknown'}`,
          });
          await ledgerEntry.save();

          // Send winner notification
          const marketName = (bid.marketId as any)?.name || 'Market';
          await this.sendWinnerNotification(user._id.toString(), user.name || 'User', marketName);
        } catch (error) {
          console.error(`Error updating winning bid ${bid._id}:`, error);
        }
      } else {
        try {
          bid.status = BidStatus.LOST;
          bid.winAmount = 0;
          const updatedBid = await bid.save();
          updatedLosingBids.push(updatedBid);
        } catch (error) {
          console.error(`Error updating losing bid ${bid._id}:`, error);
        }
      }
    }

    const totalWinAmount = updatedWinningBids.reduce((sum, bid) => sum + (bid.winAmount || 0), 0);

    return {
      updated: updatedWinningBids.length + updatedLosingBids.length,
      winners: updatedWinningBids.length,
      losers: updatedLosingBids.length,
      totalWinAmount,
      message: `Updated ${updatedWinningBids.length} winning bids and ${updatedLosingBids.length} losing bids successfully`,
    };
  }

  private async calculateHalfSangamAWinners(params: {
    marketId: string;
    date: string;
  }) {
    const { marketId, date } = params;

    if (!marketId) {
      throw new BadRequestException('marketId is required');
    }
    if (!date) {
      throw new BadRequestException('date is required');
    }

    // Normalize date & get day range
    const { filterDate, endOfDay, formattedDate } = await this.parseDateRange(date);

    // Fetch market result
    const marketResults = await this.marketResultService.findAll(
      {
        marketsId: marketId,
        date: formattedDate,
      },
      1,
      1000,
    );

    if (!marketResults.data || marketResults.data.length === 0) {
      throw new BadRequestException('No market results found for the given date and market');
    }

    const marketResult = marketResults.data[0] as any;

    if (marketResult.openPana === undefined || marketResult.openPana === null) {
      throw new BadRequestException('Open pana not found in market result');
    }

    if (marketResult.closeDigit === undefined || marketResult.closeDigit === null) {
      throw new BadRequestException('Close digit not found in market result');
    }

    // Format winning sangam as "openPana-closeDigit" (e.g., "123-4")
    const winningOpenPana = String(marketResult.openPana).padStart(3, '0');
    const winningCloseDigit = String(marketResult.closeDigit);
    const winningSangam = `${winningOpenPana}-${winningCloseDigit}`;

    // Fetch all pending HALF_SANGAM bids for this market & date
    const bids = await this.bidModel
      .find({
        status: BidStatus.PENDING,
        gameType: GameType.HALF_SANGAM,
        marketId,
        createdAt: {
          $gte: filterDate,
          $lte: endOfDay,
        },
      })
      .populate('marketId', 'name')
      .exec();

    if (!bids.length) {
      return {
        updated: 0,
        winners: 0,
        losers: 0,
        totalWinAmount: 0,
        message: 'No pending bids found for the given criteria',
      };
    }

    // Get game type rate for HALF_SANGAM (using half_sangam_a for HSA)
    const gameTypeRate = await this.gameTypeRateService.findByName('half_sangam_a' as any, 'General');
    if (!gameTypeRate) {
      throw new BadRequestException('Game type rate for Half Sangam A not found');
    }

    const multiplyBy = gameTypeRate.multiplyBy;

    const updatedWinningBids: BidDocument[] = [];
    const updatedLosingBids: BidDocument[] = [];

    // Process bids sequentially (for safety with balances). If needed, can batch/parallelize.
    for (const bid of bids) {
      // Bid digit should be in format "openPana-closeDigit" (e.g., "123-4")
      const bidSangam = bid.bidTable.digit;

      // Check if bid format matches HSA format (openPana-closeDigit): should have 3 digits, dash, 1 digit
      const hsaFormatRegex = /^\d{3}-\d$/;
      if (!hsaFormatRegex.test(bidSangam)) {
        // Skip bids that don't match HSA format (they might be HSB format)
        continue;
      }

      const isWinner = bidSangam === winningSangam;

      if (isWinner) {
        try {
          const user = await this.userService.findById(new Types.ObjectId(bid.userId).toString());
          if (!user) {
            console.error(`User not found for bid ${bid._id}`);
            continue;
          }

          const bidAmount = bid.bidTable.bid;
          const winAmount = bidAmount * multiplyBy;

          const userIdStr = user._id.toString();
          const previousBalance = await this.amountService.getBalance(userIdStr);
          const newBalance = await this.amountService.addBalance(userIdStr, winAmount);

          // Update bid
          bid.status = BidStatus.WON;
          bid.winAmount = winAmount;
          const updatedBid = await bid.save();
          updatedWinningBids.push(updatedBid);

          // Ledger entry
          const ledgerEntry = new this.balanceLedgerModel({
            userId: user._id,
            particulars: TransactionType.WIN_AMOUNT,
            debit: 0,
            credit: winAmount,
            balance: newBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Win amount for Half Sangam A - Sangam: ${bidSangam} - Market: ${(bid.marketId as any)?.name || 'Unknown'}`,
          });
          await ledgerEntry.save();

          // Send winner notification
          const marketName = (bid.marketId as any)?.name || 'Market';
          await this.sendWinnerNotification(user._id.toString(), user.name || 'User', marketName);
        } catch (error) {
          console.error(`Error updating winning bid ${bid._id}:`, error);
        }
      } else {
        try {
          bid.status = BidStatus.LOST;
          bid.winAmount = 0;
          const updatedBid = await bid.save();
          updatedLosingBids.push(updatedBid);
        } catch (error) {
          console.error(`Error updating losing bid ${bid._id}:`, error);
        }
      }
    }

    const totalWinAmount = updatedWinningBids.reduce((sum, bid) => sum + (bid.winAmount || 0), 0);

    return {
      updated: updatedWinningBids.length + updatedLosingBids.length,
      winners: updatedWinningBids.length,
      losers: updatedLosingBids.length,
      totalWinAmount,
      message: `Updated ${updatedWinningBids.length} winning bids and ${updatedLosingBids.length} losing bids successfully`,
    };
  }

  private async calculateHalfSangamBWinners(params: {
    marketId: string;
    date: string;
  }) {
    const { marketId, date } = params;

    if (!marketId) {
      throw new BadRequestException('marketId is required');
    }
    if (!date) {
      throw new BadRequestException('date is required');
    }

    // Normalize date & get day range
    const { filterDate, endOfDay, formattedDate } = await this.parseDateRange(date);

    // Fetch market result
    const marketResults = await this.marketResultService.findAll(
      {
        marketsId: marketId,
        date: formattedDate,
      },
      1,
      1000,
    );

    if (!marketResults.data || marketResults.data.length === 0) {
      throw new BadRequestException('No market results found for the given date and market');
    }

    const marketResult = marketResults.data[0] as any;

    if (marketResult.openDigit === undefined || marketResult.openDigit === null) {
      throw new BadRequestException('Open digit not found in market result');
    }

    if (marketResult.closePana === undefined || marketResult.closePana === null) {
      throw new BadRequestException('Close pana not found in market result');
    }

    // Format winning sangam as "openDigit-closePana" (e.g., "4-123")
    const winningOpenDigit = String(marketResult.openDigit);
    const winningClosePana = String(marketResult.closePana).padStart(3, '0');
    const winningSangam = `${winningOpenDigit}-${winningClosePana}`;

    // Fetch all pending HALF_SANGAM bids for this market & date
    const bids = await this.bidModel
      .find({
        status: BidStatus.PENDING,
        gameType: GameType.HALF_SANGAM,
        marketId,
        createdAt: {
          $gte: filterDate,
          $lte: endOfDay,
        },
      })
      .populate('marketId', 'name')
      .exec();

    if (!bids.length) {
      return {
        updated: 0,
        winners: 0,
        losers: 0,
        totalWinAmount: 0,
        message: 'No pending bids found for the given criteria',
      };
    }

    // Get game type rate for HALF_SANGAM (using half_sangam_b for HSB)
    const gameTypeRate = await this.gameTypeRateService.findByName('half_sangam_b' as any, 'General');
    if (!gameTypeRate) {
      throw new BadRequestException('Game type rate for Half Sangam B not found');
    }

    const multiplyBy = gameTypeRate.multiplyBy;

    const updatedWinningBids: BidDocument[] = [];
    const updatedLosingBids: BidDocument[] = [];

    // Process bids sequentially (for safety with balances). If needed, can batch/parallelize.
    for (const bid of bids) {
      // Bid digit should be in format "openDigit-closePana" (e.g., "4-123")
      const bidSangam = bid.bidTable.digit;

      // Check if bid format matches HSB format (openDigit-closePana): should have 1 digit, dash, 3 digits
      const hsbFormatRegex = /^\d-\d{3}$/;
      if (!hsbFormatRegex.test(bidSangam)) {
        // Skip bids that don't match HSB format (they might be HSA format)
        continue;
      }

      const isWinner = bidSangam === winningSangam;

      if (isWinner) {
        try {
          const user = await this.userService.findById(new Types.ObjectId(bid.userId).toString());
          if (!user) {
            console.error(`User not found for bid ${bid._id}`);
            continue;
          }

          const bidAmount = bid.bidTable.bid;
          const winAmount = bidAmount * multiplyBy;

          const userIdStr = user._id.toString();
          const previousBalance = await this.amountService.getBalance(userIdStr);
          const newBalance = await this.amountService.addBalance(userIdStr, winAmount);

          // Update bid
          bid.status = BidStatus.WON;
          bid.winAmount = winAmount;
          const updatedBid = await bid.save();
          updatedWinningBids.push(updatedBid);

          // Ledger entry
          const ledgerEntry = new this.balanceLedgerModel({
            userId: user._id,
            particulars: TransactionType.WIN_AMOUNT,
            debit: 0,
            credit: winAmount,
            balance: newBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Win amount for Half Sangam B - Sangam: ${bidSangam} - Market: ${(bid.marketId as any)?.name || 'Unknown'}`,
          });
          await ledgerEntry.save();

          // Send winner notification
          const marketName = (bid.marketId as any)?.name || 'Market';
          await this.sendWinnerNotification(user._id.toString(), user.name || 'User', marketName);
        } catch (error) {
          console.error(`Error updating winning bid ${bid._id}:`, error);
        }
      } else {
        try {
          bid.status = BidStatus.LOST;
          bid.winAmount = 0;
          const updatedBid = await bid.save();
          updatedLosingBids.push(updatedBid);
        } catch (error) {
          console.error(`Error updating losing bid ${bid._id}:`, error);
        }
      }
    }

    const totalWinAmount = updatedWinningBids.reduce((sum, bid) => sum + (bid.winAmount || 0), 0);

    return {
      updated: updatedWinningBids.length + updatedLosingBids.length,
      winners: updatedWinningBids.length,
      losers: updatedLosingBids.length,
      totalWinAmount,
      message: `Updated ${updatedWinningBids.length} winning bids and ${updatedLosingBids.length} losing bids successfully`,
    };
  }

  /**
   * Send winner notification to user
   * @param userId - User ID
   * @param userName - User name
   * @param marketName - Market name
   */
  private async sendWinnerNotification(userId: string, userName: string, marketName: string): Promise<void> {
    try {
      const notificationBody = `${userName} you are the winner of ${marketName} for today`;
      await this.notificationService.sendPushNotification(
        userId,
        'Congratulations!',
        notificationBody,
        {
          type: 'WINNER',
          marketName: marketName,
        }
      );
    } catch (error) {
      console.error(`Failed to send winner notification to user ${userId}:`, error);
      // Don't throw, continue with normal flow
    }
  }

  async parseDateRange(date: string) {
    let filterDate: Date;

    if (date.includes('/')) {
      // MM/DD/YYYY
      const [month, day, year] = date.split('/');
      filterDate = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
    } else {
      // YYYY-MM-DD
      filterDate = new Date(date);
    }

    filterDate.setHours(0, 0, 0, 0);
    const endOfDay = new Date(filterDate);
    endOfDay.setHours(23, 59, 59, 999);

    const formattedDate = `${filterDate.getFullYear()}-${String(
      filterDate.getMonth() + 1,
    ).padStart(2, '0')}-${String(filterDate.getDate()).padStart(2, '0')}`;

    return { filterDate, endOfDay, formattedDate };
  }
}
