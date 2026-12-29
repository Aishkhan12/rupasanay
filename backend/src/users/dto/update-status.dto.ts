import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { UserStatus } from '../user.schema';

export class UpdateStatusDto {
  @ApiProperty({
    example: UserStatus.ACTIVE,
    description: 'User status',
    enum: UserStatus,
    enumName: 'UserStatus',
  })
  @IsEnum(UserStatus)
  @IsNotEmpty()
  status: UserStatus;
}

