import { Module } from '@nestjs/common';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';
import { PayPalController } from './paypal.controller';
import { PayPalService } from './paypal.service';

@Module({
  imports: [],
  controllers: [ItemsController, PayPalController],
  providers: [ItemsService, PayPalService],
})
export class AppModule {}

