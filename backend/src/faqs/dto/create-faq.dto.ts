import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateFaqDto {
  @ApiProperty({ description: 'FAQ question', example: 'How do I place a bid?' })
  @IsString()
  @MinLength(3, { message: 'Question must be at least 3 characters long' })
  @MaxLength(200, { message: 'Question cannot exceed 200 characters' })
  question: string;

  @ApiProperty({ description: 'FAQ answer', example: 'You can place a bid by selecting a game type and entering your bid amount.' })
  @IsString()
  @MinLength(5, { message: 'Answer must be at least 5 characters long' })
  @MaxLength(1000, { message: 'Answer cannot exceed 1000 characters' })
  answer: string;

  @ApiPropertyOptional({ description: 'Whether the FAQ is active (defaults to true)', example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

