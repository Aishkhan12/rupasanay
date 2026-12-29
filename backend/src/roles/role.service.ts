import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role, RoleDocument } from './role.schema';

@Injectable()
export class RoleService {
  constructor(
    @InjectModel(Role.name) private roleModel: Model<RoleDocument>,
  ) { }

  async create(createRoleDto: CreateRoleDto, createdBy: string): Promise<RoleDocument> {
    // Check if role with same name exists (case-insensitive)
    const roleRegex = new RegExp(`^${createRoleDto.roleName}$`, 'i');
    const existingRole = await this.roleModel.findOne({
      roleName: { $regex: roleRegex },
    });

    if (existingRole) {
      throw new ConflictException('Role with this name already exists');
    }

    const role = new this.roleModel({
      ...createRoleDto,
      createdBy: new Types.ObjectId(createdBy),
      status: true,
    });

    return role.save();
  }

  async findAll(page: number = 1, limit: number = 10, search?: string): Promise<{
    data: RoleDocument[];
    currentPage: number;
    totalPages: number;
    totalItems: number;
    limit: number;
  }> {
    const skip = (page - 1) * limit;
    const query = search
      ? { roleName: { $regex: search, $options: 'i' } }
      : {};

    const count = await this.roleModel.countDocuments(query);
    const data = await this.roleModel
      .find(query)
      .populate({
        path: 'createdBy',
        select: 'name email',
      })
      .populate({
        path: 'updatedBy',
        select: 'name email',
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    return {
      data,
      currentPage: page,
      totalPages: Math.ceil(count / limit),
      totalItems: count,
      limit,
    };
  }

  async findOne(id: string): Promise<RoleDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid role ID');
    }

    const role = await this.roleModel.findById(id).exec();
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async update(id: string, updateRoleDto: UpdateRoleDto, updatedBy: string): Promise<RoleDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid role ID');
    }

    const currentRole = await this.roleModel.findById(id).exec();
    if (!currentRole) {
      throw new NotFoundException('Role not found');
    }

    // Check if role with same name exists (excluding current role)
    if (updateRoleDto.roleName) {
      const roleRegex = new RegExp(`^${updateRoleDto.roleName}$`, 'i');
      const roleCheck = await this.roleModel.findOne({
        roleName: { $regex: roleRegex },
        _id: { $ne: id },
      });

      if (roleCheck) {
        throw new ConflictException('Role with this name already exists');
      }
    }

    const updatedRole = await this.roleModel
      .findByIdAndUpdate(
        id,
        {
          ...updateRoleDto,
          updatedBy: new Types.ObjectId(updatedBy),
        },
        { new: true },
      )
      .exec();

    return updatedRole;
  }

  async updateStatus(id: string, status: boolean, updatedBy: string): Promise<RoleDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid role ID');
    }

    const role = await this.roleModel.findById(id).exec();
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    role.status = status;
    role.updatedBy = new Types.ObjectId(updatedBy);
    return role.save();
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid role ID');
    }

    const role = await this.roleModel.findByIdAndDelete(id).exec();
    if (!role) {
      throw new NotFoundException('Role not found');
    }
  }
}

