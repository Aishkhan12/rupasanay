import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export enum PaymentMethod {
  GPAY = 'gpay',
  PHONEPE = 'phonepe',
  PAYTM = 'paytm',
}

export class CreateUpiDetailsDto {
  @ApiProperty({
    description: 'UPI name (account holder name)',
    example: 'John Doe',
  })
  @IsNotEmpty({ message: 'UPI name is required' })
  @IsString({ message: 'UPI name must be a string' })
  upiName: string;

  @ApiProperty({
    description: 'UPI ID or UPI Number (e.g., john@paytm, john@ybl, or 9876543210)',
    example: 'john@paytm',
  })
  @IsNotEmpty({ message: 'UPI ID or UPI Number is required' })
  @IsString({ message: 'UPI ID/Number must be a string' })
  upiId: string;

  @ApiPropertyOptional({
    description: 'Payment method',
    enum: PaymentMethod,
    example: PaymentMethod.PAYTM,
  })
  @IsOptional()
  @IsEnum(PaymentMethod, { message: 'Payment method must be one of: gpay, phonepe, paytm' })
  paymentMethod?: PaymentMethod;
}

