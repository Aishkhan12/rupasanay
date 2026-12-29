import { Injectable, NotFoundException, ConflictException, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Route, RouteDocument } from './route.schema';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';

// Mirrors the top-level items in rupa999-admin/src/layouts/dashboard/nav/config-navigation.js
// so role/designation permissions have something to grant access to out of the box.
const DEFAULT_ROUTES: Array<{ title: string; path: string; icon: string }> = [
  { title: 'Dashboard', path: '/dashboard/home', icon: 'dashboard' },
  { title: 'Profits', path: '/dashboard/profit', icon: 'analytics' },
  { title: 'Users', path: '/dashboard/user', icon: 'user' },
  { title: 'Market', path: '/dashboard/markets', icon: 'ecommerce' },
  { title: 'Star Line Markets', path: '/dashboard/starline', icon: 'ecommerce' },
  { title: 'Transaction Details', path: '/dashboard/maintransaction', icon: 'banking' },
  { title: 'Bid History', path: '/dashboard/mainbidhistory', icon: 'banking' },
  { title: 'Withdraw History', path: '/dashboard/generalwithdrawhistory', icon: 'banking' },
  { title: 'Deposit History', path: '/dashboard/diposithistory', icon: 'banking' },
  { title: 'Rate Card', path: '/dashboard/ratecard', icon: 'banking' },
  { title: 'Staff', path: '/dashboard/staff', icon: 'user' },
  { title: 'Notifications', path: '/dashboard/notifications', icon: 'mail' },
  { title: 'Settings', path: '/dashboard/settings', icon: 'setting' },
];

@Injectable()
export class RouteService implements OnModuleInit {
  constructor(
    @InjectModel(Route.name) private routeModel: Model<RouteDocument>,
  ) {}

  // Seeds the default menu routes on first boot only, so Designation/Role
  // permission assignment has routes to render instead of showing
  // "No routes available" forever. Never overwrites or removes routes an
  // admin has since added/edited via the Routes API.
  async onModuleInit(): Promise<void> {
    const existingCount = await this.routeModel.countDocuments();
    if (existingCount > 0) {
      return;
    }

    const systemAdminId = new Types.ObjectId();
    await this.routeModel.insertMany(
      DEFAULT_ROUTES.map((route) => ({
        ...route,
        status: true,
        createdBy: systemAdminId,
      })),
    );
  }

  async create(createRouteDto: CreateRouteDto, createdBy: string): Promise<RouteDocument> {
    // Check if route with same title exists (case-insensitive)
    const titleRegex = new RegExp(`^${createRouteDto.title}$`, 'i');
    const existingRoute = await this.routeModel.findOne({
      title: { $regex: titleRegex },
    });

    if (existingRoute) {
      throw new ConflictException('Route with this title already exists');
    }

    const route = new this.routeModel({
      ...createRouteDto,
      createdBy: new Types.ObjectId(createdBy),
      status: true,
    });

    return route.save();
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{ data: RouteDocument[]; pagination: any }> {
    const skip = (page - 1) * limit;
    const [routes, total] = await Promise.all([
      this.routeModel
        .find()
        .populate({
          path: 'createdBy',
          select: 'name email',
        })
        .populate({
          path: 'updatedBy',
          select: 'name email',
        })
        .sort({ _id: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.routeModel.countDocuments(),
    ]);

    return {
      data: routes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<RouteDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid route ID');
    }

    const route = await this.routeModel.findById(id).exec();
    if (!route) {
      throw new NotFoundException('Route not found');
    }

    return route;
  }

  async update(id: string, updateRouteDto: UpdateRouteDto, updatedBy: string): Promise<RouteDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid route ID');
    }

    const currentRoute = await this.routeModel.findById(id).exec();
    if (!currentRoute) {
      throw new NotFoundException('Route not found');
    }

    // Check if route with same title exists (excluding current route)
    if (updateRouteDto.title) {
      const titleRegex = new RegExp(`^${updateRouteDto.title}$`, 'i');
      const routeCheck = await this.routeModel.findOne({
        title: { $regex: titleRegex },
        _id: { $ne: id },
      });

      if (routeCheck) {
        throw new ConflictException('Route with this title already exists');
      }
    }

    const updatedRoute = await this.routeModel
      .findByIdAndUpdate(
        id,
        {
          ...updateRouteDto,
          updatedBy: new Types.ObjectId(updatedBy),
        },
        { new: true },
      )
      .exec();

    return updatedRoute;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid route ID');
    }

    const route = await this.routeModel.findByIdAndDelete(id).exec();
    if (!route) {
      throw new NotFoundException('Route not found');
    }
  }
}

