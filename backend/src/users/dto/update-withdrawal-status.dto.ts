import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { WithdrawalStatus } from '../withdrawal-request.schema';

export class UpdateWithdrawalStatusDto {
  @ApiProperty({
    description: 'Withdrawal status',
    enum: WithdrawalStatus,
    example: WithdrawalStatus.APPROVED,
  })
  @IsEnum(WithdrawalStatus)
  @IsOptional()
  status?: WithdrawalStatus;

  @ApiProperty({
    description: 'Remarks for approval/rejection',
    example: 'Withdrawal approved and processed',
    required: false,
  })
  @IsString()
  @IsOptional()
  remarks?: string;
}

