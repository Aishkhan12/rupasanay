import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AdminDocument } from '../../admin/admin.schema';
import { UserDocument } from '../../users/user.schema';

export const GetUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): AdminDocument | UserDocument => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

