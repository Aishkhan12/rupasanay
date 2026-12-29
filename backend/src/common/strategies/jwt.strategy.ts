import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin, AdminDocument } from '../../admin/admin.schema';
import { User, UserDocument } from '../../users/user.schema';

export interface JwtPayload {
  email?: string;
  number?: string;
  sub: string;
  type?: 'admin' | 'user';
  role?: 'admin' | 'user';
  roleId?: string;
  isSuperAdmin?: boolean;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'your-secret-key',
    });
  }

  async validate(payload: JwtPayload): Promise<any> {
    // Check if it's an admin or user token
    if (payload.type === 'user' || payload.number) {
      const user = await this.userModel.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('Invalid token');
      }
      // Remove password from user object
      const { password, ...userWithoutPassword } = user.toObject();
      // Ensure role is included
      return { ...userWithoutPassword, role: userWithoutPassword.role || payload.role || 'user' };
    } else {
      // Default to admin for backward compatibility
      const admin = await this.adminModel.findById(payload.sub).exec();

      if (!admin) {
        throw new UnauthorizedException('Invalid token');
      }

      // Check if admin is active
      if (!admin.status) {
        throw new UnauthorizedException('Admin account is inactive');
      }

      // Populate roleId only if it exists
      if (admin.roleId) {
        await admin.populate('roleId', 'roleName');
      }

      // Remove password from admin object
      const { password, ...adminWithoutPassword } = admin.toObject();
      // Include roleId and role information
      return {
        ...adminWithoutPassword,
        role: 'admin',
        roleId: adminWithoutPassword.roleId || null,
        isSuperAdmin: adminWithoutPassword.isSuperAdmin || false,
      };
    }
  }
}

