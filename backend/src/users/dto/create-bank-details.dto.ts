import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';

export class CreateBankDetailsDto {
  @ApiProperty({
    description: 'Bank name',
    example: 'State Bank of India',
  })
  @IsNotEmpty({ message: 'Bank name is required' })
  @IsString({ message: 'Bank name must be a string' })
  bankName: string;

  @ApiProperty({
    description: 'Account holder name',
    example: 'John Doe',
  })
  @IsNotEmpty({ message: 'Account holder name is required' })
  @IsString({ message: 'Account holder name must be a string' })
  accountHolderName: string;

  @ApiProperty({
    description: 'Account number',
    example: '1234567890123',
  })
  @IsNotEmpty({ message: 'Account number is required' })
  @IsString({ message: 'Account number must be a string' })
  @MinLength(9, { message: 'Account number must be at least 9 digits' })
  @Matches(/^\d+$/, { message: 'Account number must contain only digits' })
  accountNumber: string;

  @ApiProperty({
    description: 'IFSC code',
    example: 'SBIN0001234',
  })
  @IsNotEmpty({ message: 'IFSC code is required' })
  @IsString({ message: 'IFSC code must be a string' })
  @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, {
    message: 'IFSC code must be in format: AAAA0XXXXXX (4 letters, 0, 6 alphanumeric)',
  })
  ifscCode: string;
}

