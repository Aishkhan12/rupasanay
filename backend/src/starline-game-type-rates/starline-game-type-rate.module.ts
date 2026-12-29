import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import {
  StarlineGameTypeRate,
  StarlineGameTypeRateSchema,
} from './starline-game-type-rate.schema';
import { StarlineGameTypeRateController } from './starline-game-type-rate.controller';
import { StarlineGameTypeRateService } from './starline-game-type-rate.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: StarlineGameTypeRate.name,
        schema: StarlineGameTypeRateSchema,
      },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
  ],
  controllers: [StarlineGameTypeRateController],
  providers: [StarlineGameTypeRateService, PermissionGuard],
  exports: [StarlineGameTypeRateService],
})
export class StarlineGameTypeRateModule {}
