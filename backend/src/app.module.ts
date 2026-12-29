import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminModule } from './admin/admin.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BidModule } from './bids/bid.module';
import { FirebaseModule } from './common/firebase/firebase.module';
import { FcmTokenModule } from './fcm-tokens/fcm-token.module';
import { FaqModule } from './faqs/faq.module';
import { GameTypeRateModule } from './game-type-rates/game-type-rate.module';
import { StarlineGameTypeRateModule } from './starline-game-type-rates/starline-game-type-rate.module';
import { HelpSupportModule } from './help-support/help-support.module';
import { MarketModule } from './markets/market.module';
import { MarqueeMessageModule } from './marquee-message/marquee-message.module';
import { WhatsappGroupModule } from './whatsapp-group/whatsapp-group.module';
import { NotificationModule } from './notifications/notification.module';
import { PermissionModule } from './permissions/permission.module';
import { RoleModule } from './roles/role.module';
import { RouteModule } from './routes/route.module';
import { StarlineMarketModule } from './starline-markets/starline-market.module';
import { UserModule } from './users/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI') || 'mongodb://localhost:27017/rupa999',
      }),
      inject: [ConfigService],
    }),
    FirebaseModule,
    AdminModule,
    UserModule,
    RoleModule,
    RouteModule,
    PermissionModule,
    MarketModule,
    StarlineMarketModule,
    BidModule,
    GameTypeRateModule,
    StarlineGameTypeRateModule,
    NotificationModule,
    HelpSupportModule,
    FaqModule,
    FcmTokenModule,
    MarqueeMessageModule,
    WhatsappGroupModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
