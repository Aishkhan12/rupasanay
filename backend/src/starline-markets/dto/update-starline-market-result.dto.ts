import { PartialType } from '@nestjs/swagger';
import { CreateStarlineMarketResultDto } from './create-starline-market-result.dto';

export class UpdateStarlineMarketResultDto extends PartialType(CreateStarlineMarketResultDto) {}
