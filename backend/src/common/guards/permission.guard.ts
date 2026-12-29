import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PERMISSION_KEY, RequiredPermission } from '../decorators/require-permission.decorator';
import { Route, RouteDocument } from '../../routes/route.schema';
import { Permission, PermissionDocument } from '../../permissions/permission.schema';

// Enforces the Designation/Permission system a staff member is assigned.
// Runs after JwtAuthGuard/RolesGuard, both of which only check the coarse
// 'admin' vs 'user' role - they let every staff account through regardless
// of their Designation's actual granted permissions. This guard closes that
// gap: a staff member with no permission recorded for a section is denied,
// even though their JWT role is 'admin'.
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectModel(Route.name) private routeModel: Model<RouteDocument>,
    @InjectModel(Permission.name) private permissionModel: Model<PermissionDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<RequiredPermission>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!required) {
      return true; // Endpoint doesn't declare a permission requirement
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Super admins always have full access.
    if (user.isSuperAdmin === true) {
      return true;
    }

    if (required.selfBodyField && request.body?.[required.selfBodyField] === String(user._id)) {
      return true;
    }

    const roleId = user.roleId?._id || user.roleId;
    if (!roleId) {
      throw new ForbiddenException('No designation assigned to this account. Contact an administrator.');
    }

    const route = await this.routeModel.findOne({ title: required.section }).exec();
    if (!route) {
      // Section isn't a recognized permission-controlled route - fail closed.
      throw new ForbiddenException('Access denied');
    }

    const permission = await this.permissionModel
      .findOne({
        roleId: new Types.ObjectId(roleId),
        routeId: route._id,
        status: true,
      })
      .exec();

    if (!permission || permission[required.action] !== true) {
      throw new ForbiddenException(
        `Your designation does not have "${required.action}" permission for ${required.section}`,
      );
    }

    return true;
  }
}
