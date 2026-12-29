import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Admin, AdminSchema } from '../admin/admin.schema';
import { Bid, BidSchema } from '../bids/bid.schema';
import { WinnerCalculatorModule } from '../common/winnercalculator/winner-calculator.module';
import { PermissionGuard } from '../common/guards/permission.guard';
import { NotificationModule } from '../notifications/notification.module';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { BalanceLedger, BalanceLedgerSchema } from '../users/balance-ledger.schema';
import { User, UserSchema } from '../users/user.schema';
import { MarketResultController } from './market-result.controller';
import { MarketResult, MarketResultSchema } from './market-result.schema';
import { MarketResultService } from './market-result.service';
import { MarketController } from './market.controller';
import { Market, MarketSchema } from './market.schema';
import { MarketService } from './market.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Market.name, schema: MarketSchema },
      { name: MarketResult.name, schema: MarketResultSchema },
      { name: Admin.name, schema: AdminSchema },
      { name: User.name, schema: UserSchema },
      { name: Bid.name, schema: BidSchema },
      { name: BalanceLedger.name, schema: BalanceLedgerSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
    forwardRef(() => WinnerCalculatorModule),
    forwardRef(() => NotificationModule),
  ],
  controllers: [MarketController, MarketResultController],
  providers: [MarketService, MarketResultService, PermissionGuard],
  exports: [MarketService, MarketResultService],
})
export class MarketModule { }

