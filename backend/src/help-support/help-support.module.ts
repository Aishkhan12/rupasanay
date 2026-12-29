import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { HelpSupport, HelpSupportSchema } from './help-support.schema';
import { HelpSupportController } from './help-support.controller';
import { HelpSupportService } from './help-support.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: HelpSupport.name, schema: HelpSupportSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
  ],
  controllers: [HelpSupportController],
  providers: [HelpSupportService, PermissionGuard],
  exports: [HelpSupportService],
})
export class HelpSupportModule {}

