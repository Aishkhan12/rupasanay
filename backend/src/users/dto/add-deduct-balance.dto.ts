import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsPositive, Min } from 'class-validator';

export enum BalanceAction {
  ADD = 'add',
  DEDUCT = 'deduct',
}

export class AddDeductBalanceDto {
  @ApiProperty({
    example: 1000,
    description: 'Amount to add or deduct',
    minimum: 0.01,
  })
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  @Min(0.01)
  amount: number;

  @ApiProperty({
    example: BalanceAction.ADD,
    description: 'Action to perform: add or deduct',
    enum: BalanceAction,
    enumName: 'BalanceAction',
  })
  @IsEnum(BalanceAction)
  @IsNotEmpty()
  action: BalanceAction;
}

