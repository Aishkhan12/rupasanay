import { PartialType } from '@nestjs/swagger';
import { CreateStarlineMarketDto } from './create-starline-market.dto';

export class UpdateStarlineMarketDto extends PartialType(CreateStarlineMarketDto) {}
