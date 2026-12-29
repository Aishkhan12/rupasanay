import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GameTypeRateModule } from '../game-type-rates/game-type-rate.module';
import { MarketModule } from '../markets/market.module';
import { StarlineGameTypeRateModule } from '../starline-game-type-rates/starline-game-type-rate.module';
import { StarlineMarketModule } from '../starline-markets/starline-market.module';
import { BalanceLedger, BalanceLedgerSchema } from '../users/balance-ledger.schema';
import { UserModule } from '../users/user.module';
import { BidController } from './bid.controller';
import { Bid, BidSchema } from './bid.schema';
import { BidService } from './bid.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Bid.name, schema: BidSchema },
      { name: BalanceLedger.name, schema: BalanceLedgerSchema },
    ]),
    forwardRef(() => UserModule),
    MarketModule,
    StarlineMarketModule,
    GameTypeRateModule,
    StarlineGameTypeRateModule,
  ],
  controllers: [BidController],
  providers: [BidService],
  exports: [BidService],
})
export class BidModule { }

