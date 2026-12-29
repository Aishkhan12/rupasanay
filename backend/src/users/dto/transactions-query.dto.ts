import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { TransactionType } from '../balance-ledger.schema';

export class TransactionsQueryDto {
  @ApiProperty({
    required: false,
    description: 'Page number',
    example: 1,
    default: 1,
  })
  @Transform(({ value }) => parseInt(value) || 1)
  @IsOptional()
  page?: number;

  @ApiProperty({
    required: false,
    description: 'Items per page',
    example: 10,
    default: 10,
  })
  @Transform(({ value }) => parseInt(value) || 10)
  @IsOptional()
  limit?: number;

  @ApiProperty({
    required: false,
    description: 'Filter by transaction type',
    enum: TransactionType,
    example: TransactionType.DEPOSIT,
  })
  @IsOptional()
  @IsEnum(TransactionType)
  particulars?: TransactionType;
}

