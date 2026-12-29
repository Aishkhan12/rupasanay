import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateStatusDto {
  @ApiProperty({
    example: true,
    description: 'Admin status (active/inactive)',
  })
  @IsBoolean({ message: 'Status must be a boolean value' })
  @IsNotEmpty({ message: 'Status is required' })
  status: boolean;
}

