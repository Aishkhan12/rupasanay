import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, Min } from 'class-validator';
import { WithdrawalMethod } from '../withdrawal-request.schema';

export class CreateWithdrawalRequestDto {
  @ApiProperty({
    description: 'Withdrawal amount',
    example: 1000,
    minimum: 100,
  })
  @IsNumber()
  @IsNotEmpty()
  @Min(100, { message: 'Minimum withdrawal amount is ₹100' })
  amount: number;

  @ApiProperty({
    description: 'Withdrawal method',
    enum: WithdrawalMethod,
    example: WithdrawalMethod.GPAY,
  })
  @IsEnum(WithdrawalMethod)
  @IsNotEmpty()
  method: WithdrawalMethod;
}

