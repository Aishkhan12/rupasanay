import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { GameTypeRate, GameTypeRateSchema } from './game-type-rate.schema';
import { GameTypeRateController } from './game-type-rate.controller';
import { GameTypeRateService } from './game-type-rate.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GameTypeRate.name, schema: GameTypeRateSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
  ],
  controllers: [GameTypeRateController],
  providers: [GameTypeRateService, PermissionGuard],
  exports: [GameTypeRateService],
})
export class GameTypeRateModule {}

