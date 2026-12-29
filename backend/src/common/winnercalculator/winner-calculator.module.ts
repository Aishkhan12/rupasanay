import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Bid, BidSchema } from '../../bids/bid.schema';
import { GameTypeRateModule } from '../../game-type-rates/game-type-rate.module';
import { MarketModule } from '../../markets/market.module';
import { NotificationModule } from '../../notifications/notification.module';
import { BalanceLedger, BalanceLedgerSchema } from '../../users/balance-ledger.schema';
import { UserModule } from '../../users/user.module';
import { WinnerCalculatorService } from './winner-calculator.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Bid.name, schema: BidSchema },
      { name: BalanceLedger.name, schema: BalanceLedgerSchema },
    ]),
    forwardRef(() => MarketModule),
    GameTypeRateModule,
    forwardRef(() => UserModule),
    forwardRef(() => NotificationModule),
  ],
  providers: [WinnerCalculatorService],
  exports: [WinnerCalculatorService],
})
export class WinnerCalculatorModule { }

