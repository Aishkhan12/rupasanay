import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FirebaseModule } from '../common/firebase/firebase.module';
import { PermissionGuard } from '../common/guards/permission.guard';
import { FcmTokenModule } from '../fcm-tokens/fcm-token.module';
import { Permission, PermissionSchema } from '../permissions/permission.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { UserModule } from '../users/user.module';
import { NotificationController } from './notification.controller';
import { Notification, NotificationSchema } from './notification.schema';
import { NotificationService } from './notification.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Notification.name, schema: NotificationSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Permission.name, schema: PermissionSchema },
    ]),
    FirebaseModule,
    FcmTokenModule,
    forwardRef(() => UserModule),
  ],
  controllers: [NotificationController],
  providers: [NotificationService, PermissionGuard],
  exports: [NotificationService],
})
export class NotificationModule { }

