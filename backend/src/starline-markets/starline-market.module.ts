import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Admin, AdminSchema } from '../admin/admin.schema';
import { Bid, BidSchema } from '../bids/bid.schema';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { BalanceLedger, BalanceLedgerSchema } from '../users/balance-ledger.schema';
import { UserModule } from '../users/user.module';
import { StarlineGameTypeRateModule } from '../starline-game-type-rates/starline-game-type-rate.module';
import { NotificationModule } from '../notifications/notification.module';
import { StarlineMarketController } from './starline-market.controller';
import { StarlineMarketResultController } from './starline-market-result.controller';
import { StarlineMarket, StarlineMarketSchema } from './starline-market.schema';
import { StarlineMarketResult, StarlineMarketResultSchema } from './starline-market-result.schema';
import { StarlineMarketService } from './starline-market.service';
import { StarlineMarketResultService } from './starline-market-result.service';
import { StarlineWinnerCalculatorService } from './starline-winner-calculator.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: StarlineMarket.name, schema: StarlineMarketSchema },
      { name: StarlineMarketResult.name, schema: StarlineMarketResultSchema },
      { name: Admin.name, schema: AdminSchema },
      { name: Bid.name, schema: BidSchema },
      { name: BalanceLedger.name, schema: BalanceLedgerSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
    forwardRef(() => UserModule),
    StarlineGameTypeRateModule,
    NotificationModule,
  ],
  controllers: [StarlineMarketController, StarlineMarketResultController],
  providers: [StarlineMarketService, StarlineMarketResultService, StarlineWinnerCalculatorService, PermissionGuard],
  exports: [StarlineMarketService, StarlineMarketResultService],
})
export class StarlineMarketModule {}
