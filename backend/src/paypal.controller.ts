import { Controller, Post, Get, Patch, Body, Param } from '@nestjs/common';
import { PayPalService } from './paypal.service';

@Controller('api/paypal')
export class PayPalController {
  constructor(private paypalService: PayPalService) {}

  @Post('create-order')
  async createOrder(@Body() body: any) {
    const { amount, currencyCode, returnUrl, cancelUrl, items } = body;
    
    return await this.paypalService.createOrder(
      amount,
      currencyCode || 'USD',
      returnUrl || 'http://localhost:4200/return',
      cancelUrl || 'http://localhost:4200/cancel',
      items,
    );
  }

  @Patch('update-order/:orderId')
  async updateOrder(@Param('orderId') orderId: string, @Body() body: any) {
    const { updates } = body;
    return await this.paypalService.updateOrder(orderId, updates);
  }

  @Post('authorize-order/:orderId')
  async authorizeOrder(@Param('orderId') orderId: string) {
    return await this.paypalService.authorizeOrder(orderId);
  }

  @Post('capture-order/:orderId')
  async captureOrder(@Param('orderId') orderId: string) {
    return await this.paypalService.captureOrder(orderId);
  }

  @Get('order/:orderId')
  async getOrderDetails(@Param('orderId') orderId: string) {
    return await this.paypalService.getOrderDetails(orderId);
  }
}

