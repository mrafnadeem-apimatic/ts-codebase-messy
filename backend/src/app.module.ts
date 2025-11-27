import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';
import { PayPalController } from './paypal.controller';
import { PayPalService } from './paypal.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
  ],
  controllers: [ItemsController, PayPalController],
  providers: [ItemsService, PayPalService],
})
export class AppModule {}

