import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionGuard } from '../common/guards/permission.guard';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { WhatsappGroupController } from './whatsapp-group.controller';
import { WhatsappGroup, WhatsappGroupSchema } from './whatsapp-group.schema';
import { WhatsappGroupService } from './whatsapp-group.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: WhatsappGroup.name, schema: WhatsappGroupSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
  ],
  controllers: [WhatsappGroupController],
  providers: [WhatsappGroupService, PermissionGuard],
  exports: [WhatsappGroupService],
})
export class WhatsappGroupModule {}
