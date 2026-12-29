import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { Session } from '../market-result.schema';

export class RevertMarketResultDto {
  @ApiProperty({
    example: Session.OPEN,
    description: 'Which half of the result to revert',
    enum: Session,
  })
  @IsEnum(Session)
  @IsNotEmpty()
  session: Session;
}
