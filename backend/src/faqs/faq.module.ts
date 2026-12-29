import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { FaqController } from './faq.controller';
import { Faq, FaqSchema } from './faq.schema';
import { FaqService } from './faq.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Faq.name, schema: FaqSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
  ],
  controllers: [FaqController],
  providers: [FaqService, PermissionGuard],
  exports: [FaqService],
})
export class FaqModule {}


