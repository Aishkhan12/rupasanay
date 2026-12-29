import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { FirebaseService } from './firebase.service';
import { AmountService } from './amount.service';
import { Amount, AmountSchema } from '../../users/amount.schema';

@Global()
@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: Amount.name, schema: AmountSchema },
    ]),
  ],
  providers: [FirebaseService, AmountService],
  exports: [FirebaseService, AmountService],
})
export class FirebaseModule {}

