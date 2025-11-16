import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { ItemsService } from './items.service';

@Controller('api/items')
export class ItemsController {
  constructor(private itemsService: ItemsService) {}

  @Get()
  async getAllItems() {
    // No error handling, no validation
    return await this.itemsService.getAllItems();
  }

  @Get(':id')
  async getItem(@Param('id') id: string) {
    // No validation that id is a number
    const numId = parseInt(id, 10);
    return await this.itemsService.getItemById(numId);
  }

  @Post('buy')
  async buyItem(@Body() body: any) {
    // No validation, no type checking, accepts any body
    return await this.itemsService.processPurchase(body.itemId, body.userId);
  }
}

