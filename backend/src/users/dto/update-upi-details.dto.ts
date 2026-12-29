import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaymentMethod } from './create-upi-details.dto';

export class UpdateUpiDetailsDto {
  @ApiPropertyOptional({
    description: 'UPI name (account holder name)',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString({ message: 'UPI name must be a string' })
  upiName?: string;

  @ApiPropertyOptional({
    description: 'UPI ID or UPI Number (e.g., john@paytm, john@ybl, or 9876543210)',
    example: 'john@paytm',
  })
  @IsOptional()
  @IsString({ message: 'UPI ID/Number must be a string' })
  upiId?: string;

  @ApiPropertyOptional({
    description: 'Payment method',
    enum: PaymentMethod,
    example: PaymentMethod.PAYTM,
  })
  @IsOptional()
  @IsEnum(PaymentMethod, { message: 'Payment method must be one of: gpay, phonepe, paytm' })
  paymentMethod?: PaymentMethod;
}

