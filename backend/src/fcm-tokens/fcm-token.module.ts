import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FcmTokenController } from './fcm-token.controller';
import { FcmToken, FcmTokenSchema } from './fcm-token.schema';
import { FcmTokenService } from './fcm-token.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: FcmToken.name, schema: FcmTokenSchema }]),
  ],
  controllers: [FcmTokenController],
  providers: [FcmTokenService],
  exports: [FcmTokenService],
})
export class FcmTokenModule { }

