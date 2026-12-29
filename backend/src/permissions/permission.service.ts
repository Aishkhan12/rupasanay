import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Permission, PermissionDocument } from './permission.schema';
import { CreatePermissionDto, PermissionItemDto } from './dto/create-permission.dto';
import { Role } from '../roles/role.schema';
import { Route } from '../routes/route.schema';

@Injectable()
export class PermissionService {
  constructor(
    @InjectModel(Permission.name) private permissionModel: Model<PermissionDocument>,
    @InjectModel(Role.name) private roleModel: Model<Role>,
    @InjectModel(Route.name) private routeModel: Model<Route>,
  ) {}

  async create(createPermissionDto: CreatePermissionDto, createdBy: string): Promise<void> {
    const { roleId, permission } = createPermissionDto;

    // Validate roleId
    if (!Types.ObjectId.isValid(roleId)) {
      throw new BadRequestException('Invalid role ID');
    }

    const role = await this.roleModel.findById(roleId).exec();
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Validate all routeIds
    const invalidPermission = permission.find(
      (ele) => !Types.ObjectId.isValid(ele.routeId),
    );

    if (invalidPermission) {
      throw new BadRequestException('Invalid route ID');
    }

    // Verify all routes exist
    const routeIds = permission.map((p) => new Types.ObjectId(p.routeId));
    const routes = await this.routeModel.find({ _id: { $in: routeIds } }).exec();
    if (routes.length !== permission.length) {
      throw new NotFoundException('One or more routes not found');
    }

    // Delete existing permissions for this role
    await this.permissionModel.deleteMany({ roleId: new Types.ObjectId(roleId) }).exec();

    // Create bulk permissions
    const permissionEntries = permission.map((ele) => ({
      roleId: new Types.ObjectId(roleId),
      routeId: new Types.ObjectId(ele.routeId),
      add: ele.add,
      view: ele.view,
      edit: ele.edit,
      delete: ele.delete,
      status: true,
      createdBy: new Types.ObjectId(createdBy),
    }));

    await this.permissionModel.insertMany(permissionEntries);
  }

  async findByRoleId(roleId: string): Promise<any[]> {
    if (!Types.ObjectId.isValid(roleId)) {
      throw new BadRequestException('Invalid role ID');
    }

    const permissions = await this.permissionModel
      .find({
        roleId: new Types.ObjectId(roleId),
        status: true,
      })
      .populate({
        path: 'routeId',
        select: '_id title path icon parent menuMaster',
      })
      .exec();

    if (!permissions || permissions.length === 0) {
      return [];
    }

    // Format the response
    const data = permissions.map((item) => {
      const route = item.routeId as any;
      return {
        _id: route?._id ?? null,
        title: route?.title ?? null,
        path: route?.path ?? null,
        icon: route?.icon ?? null,
        parent: route?.parent ?? null,
        menuMaster: route?.menuMaster ?? null,
        add: item?.add ?? null,
        view: item?.view ?? null,
        edit: item?.edit ?? null,
        delete: item?.delete ?? null,
      };
    });

    return data;
  }
}

