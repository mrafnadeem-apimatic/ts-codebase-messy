import { Component, OnInit } from '@angular/core';
import { ItemService } from './item.service';

// Main component with too many responsibilities
@Component({
  selector: 'app-root',
  template: `
    <div style="height: 30vh; overflow: hidden;">
      <app-carousel (itemSelected)="handleItemSelect($event)"></app-carousel>
    </div>
    <div style="height: 70vh; overflow: auto;">
      <app-item-detail [item]="selectedItem" (buyClicked)="handleBuy($event)"></app-item-detail>
    </div>
  `,
  styles: []
})
export class AppComponent implements OnInit {
  // No type safety, using any
  selectedItem: any = null;

  constructor(private itemService: ItemService) {}

  ngOnInit() {
    // Empty but required by interface
  }

  // Event handler with no validation
  handleItemSelect(item: any) {
    this.selectedItem = item;
  }

  // Mixed concerns - should be in a service
  handleBuy(itemId: number) {
    // No error handling, no user feedback
    this.itemService.buyItem(itemId).subscribe(
      (result: any) => {
        alert('Purchase successful! Order ID: ' + result.orderId);
      },
      (error: any) => {
        alert('Purchase failed: ' + error);
      }
    );
  }
}

