import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { MarqueeMessageController } from './marquee-message.controller';
import { MarqueeMessage, MarqueeMessageSchema } from './marquee-message.schema';
import { MarqueeMessageService } from './marquee-message.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: MarqueeMessage.name, schema: MarqueeMessageSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
  ],
  controllers: [MarqueeMessageController],
  providers: [MarqueeMessageService, PermissionGuard],
  exports: [MarqueeMessageService],
})
export class MarqueeMessageModule {}
