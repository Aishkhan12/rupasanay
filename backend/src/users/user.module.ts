import { Module, forwardRef } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import type { StringValue } from 'ms';
import { Admin, AdminSchema } from '../admin/admin.schema';
import { BidModule } from '../bids/bid.module';
import { Bid, BidSchema } from '../bids/bid.schema';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { JwtStrategy } from '../common/strategies/jwt.strategy';
import { GameTypeRateModule } from '../game-type-rates/game-type-rate.module';
import { Market, MarketSchema } from '../markets/market.schema';
import { NotificationModule } from '../notifications/notification.module';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { BalanceLedger, BalanceLedgerSchema } from './balance-ledger.schema';
import { BankDetails, BankDetailsSchema } from './bank-details.schema';
import { UpiDetails, UpiDetailsSchema } from './upi-details.schema';
import { UserController } from './user.controller';
import { User, UserSchema } from './user.schema';
import { UserService } from './user.service';
import { WithdrawalRequest, WithdrawalRequestSchema } from './withdrawal-request.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: BankDetails.name, schema: BankDetailsSchema },
      { name: UpiDetails.name, schema: UpiDetailsSchema },
      { name: BalanceLedger.name, schema: BalanceLedgerSchema },
      { name: WithdrawalRequest.name, schema: WithdrawalRequestSchema },
      { name: Admin.name, schema: AdminSchema },
      { name: Bid.name, schema: BidSchema },
      { name: Market.name, schema: MarketSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
    forwardRef(() => BidModule),
    forwardRef(() => NotificationModule),
    GameTypeRateModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: {
          expiresIn: (configService.get<string>('JWT_EXPIRATION') || '24h') as StringValue,
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [UserController],
  providers: [UserService, JwtStrategy, JwtAuthGuard, RolesGuard, PermissionGuard],
  exports: [UserService, JwtAuthGuard],
})
export class UserModule { }

