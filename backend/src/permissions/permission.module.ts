import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PermissionService } from './permission.service';
import { PermissionController } from './permission.controller';
import { Permission, PermissionSchema } from './permission.schema';
import { Role, RoleSchema } from '../roles/role.schema';
import { Route, RouteSchema } from '../routes/route.schema';
import { Admin, AdminSchema } from '../admin/admin.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Permission.name, schema: PermissionSchema },
      { name: Role.name, schema: RoleSchema },
      { name: Route.name, schema: RouteSchema },
      { name: Admin.name, schema: AdminSchema },
    ]),
  ],
  controllers: [PermissionController],
  providers: [PermissionService],
  exports: [PermissionService],
})
export class PermissionModule {}

