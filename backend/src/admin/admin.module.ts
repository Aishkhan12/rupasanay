import { Module, forwardRef } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import type { StringValue } from 'ms';
import { BidModule } from '../bids/bid.module';
import { Bid, BidSchema } from '../bids/bid.schema';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { JwtStrategy } from '../common/strategies/jwt.strategy';
import { Market, MarketSchema } from '../markets/market.schema';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Role, RoleSchema } from '../roles/role.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { Amount, AmountSchema } from '../users/amount.schema';
import { BalanceLedger, BalanceLedgerSchema } from '../users/balance-ledger.schema';
import { UserModule } from '../users/user.module';
import { User, UserSchema } from '../users/user.schema';
import { WithdrawalRequest, WithdrawalRequestSchema } from '../users/withdrawal-request.schema';
import { AdminController } from './admin.controller';
import { Admin, AdminSchema } from './admin.schema';
import { AdminService } from './admin.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Admin.name, schema: AdminSchema },
      { name: User.name, schema: UserSchema },
      { name: Role.name, schema: RoleSchema },
      { name: Market.name, schema: MarketSchema },
      { name: Bid.name, schema: BidSchema },
      { name: BalanceLedger.name, schema: BalanceLedgerSchema },
      { name: Amount.name, schema: AmountSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
      { name: WithdrawalRequest.name, schema: WithdrawalRequestSchema },
    ]),
    forwardRef(() => UserModule),
    forwardRef(() => BidModule),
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
  controllers: [AdminController],
  providers: [AdminService, JwtStrategy, JwtAuthGuard, RolesGuard, PermissionGuard],
  exports: [AdminService, JwtAuthGuard],
})
export class AdminModule { }
