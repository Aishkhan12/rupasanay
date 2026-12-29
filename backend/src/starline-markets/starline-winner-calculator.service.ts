import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AmountService } from '../common/firebase/amount.service';
import { Bid, BidDocument, BidStatus, GameType } from '../bids/bid.schema';
import { BalanceLedger, BalanceLedgerDocument, TransactionType } from '../users/balance-ledger.schema';
import { UserService } from '../users/user.service';
import { StarlineGameTypeRateService } from '../starline-game-type-rates/starline-game-type-rate.service';
import { NotificationService } from '../notifications/notification.service';
import { StarlineMarketResultDocument } from './starline-market-result.schema';

@Injectable()
export class StarlineWinnerCalculatorService {
  constructor(
    @InjectModel(Bid.name) private bidModel: Model<BidDocument>,
    @InjectModel(BalanceLedger.name) private balanceLedgerModel: Model<BalanceLedgerDocument>,
    private userService: UserService,
    private amountService: AmountService,
    private starlineGameTypeRateService: StarlineGameTypeRateService,
    private notificationService: NotificationService,
  ) {}

  /**
   * After starline market result is created/updated, update all pending bids for that market/date:
   * - Match digit/pana with result openDigit/openPana
   * - Set WON/LOST, winAmount, add balance and ledger for winners
   */
  async updateBidsAfterResult(result: StarlineMarketResultDocument): Promise<{
    updated: number;
    winners: number;
    losers: number;
    totalWinAmount: number;
  }> {
    // Extract marketId - handle both ObjectId and string formats
    let marketId: string | null = null;
    if (result.marketsId) {
      if (Types.ObjectId.isValid(result.marketsId)) {
        marketId = result.marketsId instanceof Types.ObjectId 
          ? result.marketsId.toString() 
          : String(result.marketsId);
      } else if (typeof result.marketsId === 'string' && Types.ObjectId.isValid(result.marketsId)) {
        marketId = result.marketsId;
      }
    }

    // Validate marketId is a valid ObjectId string
    if (!marketId || !Types.ObjectId.isValid(marketId)) {
      console.error('Invalid marketId in starline result:', result.marketsId);
      return { updated: 0, winners: 0, losers: 0, totalWinAmount: 0 };
    }

    const resultDate = result.date instanceof Date ? result.date : new Date(result.date);
    const startOfDay = new Date(resultDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(resultDate);
    endOfDay.setHours(23, 59, 59, 999);

    // When percentage is 'yes' there is no digit/pana - nothing to settle
    if ((result as any).percentage === 'yes') {
      return { updated: 0, winners: 0, losers: 0, totalWinAmount: 0 };
    }

    const openDigit = (result as any).openDigit != null ? Number((result as any).openDigit) : null;
    const openPana = (result as any).openPana != null ? Number((result as any).openPana) : null;

    if (openDigit == null && openPana == null) {
      return { updated: 0, winners: 0, losers: 0, totalWinAmount: 0 };
    }

    const winningDigitStr = openDigit != null ? String(openDigit) : null;
    const winningPanaStr =
      openPana != null ? String(openPana).padStart(3, '0') : null;

    const bids = await this.bidModel
      .find({
        status: BidStatus.PENDING,
        starlineMarketId: new Types.ObjectId(marketId),
        createdAt: { $gte: startOfDay, $lte: endOfDay },
      })
      .populate('starlineMarketId', 'name')
      .exec();

    if (!bids.length) {
      return { updated: 0, winners: 0, losers: 0, totalWinAmount: 0 };
    }

    const updatedWinningBids: BidDocument[] = [];
    const updatedLosingBids: BidDocument[] = [];

    for (const bid of bids) {
      const gameType = bid.gameType;
      const rate = await this.starlineGameTypeRateService.findByName(gameType, 'Starline');
      const multiplyBy = rate?.multiplyBy ?? 0;

      let isWinner = false;
      const table = Array.isArray(bid.bidTable) ? bid.bidTable[0] : bid.bidTable;
      const bidDigit = table?.digit != null ? String(table.digit).trim() : '';
      const bidDigitPadded = bidDigit.length <= 3 ? bidDigit.padStart(3, '0') : bidDigit;

      if (GameType.SINGLE_DIGIT === gameType && winningDigitStr != null) {
        isWinner = bidDigit === winningDigitStr || bidDigit === String(openDigit);
      } else if (
        [GameType.SINGLE_PANA, GameType.DOUBLE_PANA, GameType.TRIPLE_PANA].includes(gameType) &&
        winningPanaStr != null
      ) {
        isWinner = bidDigitPadded === winningPanaStr || bidDigit === winningPanaStr;
      } else if (winningDigitStr != null) {
        isWinner = bidDigit === winningDigitStr || bidDigitPadded === winningPanaStr;
      } else if (winningPanaStr != null) {
        isWinner = bidDigitPadded === winningPanaStr || bidDigit === winningPanaStr;
      }

      if (isWinner) {
        try {
          const user = await this.userService.findById(new Types.ObjectId(bid.userId).toString());
          if (!user) continue;

          const bidAmount = table?.bid ?? 0;
          const winAmount = bidAmount * multiplyBy;

          const userIdStr = user._id.toString();
          const newBalance = await this.amountService.addBalance(userIdStr, winAmount);

          bid.status = BidStatus.WON;
          bid.winAmount = winAmount;
          await bid.save();
          updatedWinningBids.push(bid);

          const ledgerEntry = new this.balanceLedgerModel({
            userId: user._id,
            particulars: TransactionType.WIN_AMOUNT,
            debit: 0,
            credit: winAmount,
            balance: newBalance,
            createdBy: null,
            bidId: bid._id,
            remarks: `Starline win - ${gameType} - Digit: ${table?.digit} - Market: ${(bid.starlineMarketId as any)?.name || 'Starline'}`,
          });
          await ledgerEntry.save();

          const marketName = (bid.starlineMarketId as any)?.name || 'Starline';
          try {
            const notificationBody = `${user.name || 'You'} you are the winner of ${marketName} for today. Win amount: ₹${winAmount}`;
            await this.notificationService.sendPushNotification(
              userIdStr,
              'Congratulations!',
              notificationBody,
              { type: 'WINNER', marketName },
            );
          } catch (notifErr) {
            console.error(`Failed to send starline winner notification to user ${userIdStr}:`, notifErr);
          }
        } catch (err) {
          console.error(`Starline winner update failed for bid ${bid._id}:`, err);
        }
      } else {
        try {
          bid.status = BidStatus.LOST;
          bid.winAmount = 0;
          await bid.save();
          updatedLosingBids.push(bid);
        } catch (err) {
          console.error(`Starline loser update failed for bid ${bid._id}:`, err);
        }
      }
    }

    const totalWinAmount = updatedWinningBids.reduce((sum, b) => sum + (b.winAmount || 0), 0);
    return {
      updated: updatedWinningBids.length + updatedLosingBids.length,
      winners: updatedWinningBids.length,
      losers: updatedLosingBids.length,
      totalWinAmount,
    };
  }
}
