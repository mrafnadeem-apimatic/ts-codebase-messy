import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ItemService } from './item.service';
import { updateGlobalItem } from './global-utils';

// Messy carousel component with magic numbers and tight coupling
@Component({
  selector: 'app-carousel',
  template: `
    <div style="height: 100%; position: relative; background: #f0f0f0; padding: 20px;">
      <h2 style="text-align: center; margin-bottom: 20px;">Products</h2>
      <div style="display: flex; gap: 15px; overflow-x: auto; padding: 10px; height: calc(100% - 60px); align-items: center;">
        <div 
          *ngFor="let item of items; let i = index" 
          (click)="selectItem(item)"
          [style.background]="selectedIndex === i ? '#007bff' : '#fff'"
          [style.color]="selectedIndex === i ? '#fff' : '#000'"
          style="min-width: 200px; padding: 15px; border-radius: 8px; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.1); transition: all 0.3s; border: 2px solid #ddd;">
          <img [src]="item.image" [alt]="item.name" style="width: 100%; height: 120px; object-fit: cover; border-radius: 4px; margin-bottom: 10px;">
          <h3 style="font-size: 16px; margin-bottom: 5px;">{{ item.name }}</h3>
          <p style="font-size: 14px; font-weight: bold;">\${{ item.price }}</p>
        </div>
      </div>
      <button 
        (click)="scrollLeft()" 
        style="position: absolute; left: 10px; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; padding: 10px 15px; border-radius: 50%; cursor: pointer; font-size: 18px;">
        ‹
      </button>
      <button 
        (click)="scrollRight()" 
        style="position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: rgba(0,0,0,0.5); color: white; border: none; padding: 10px 15px; border-radius: 50%; cursor: pointer; font-size: 18px;">
        ›
      </button>
    </div>
  `,
  styles: []
})
export class CarouselComponent implements OnInit {
  // No type safety
  items: any[] = [];
  selectedIndex: number = -1;
  
  // Event emitter with no type
  @Output() itemSelected = new EventEmitter<any>();

  constructor(private itemService: ItemService) {}

  ngOnInit() {
    // Direct subscription without proper cleanup
    this.itemService.getItems().subscribe(
      (data: any) => {
        this.items = data;
        // Auto-select first item - magic behavior
        if (this.items.length > 0) {
          this.selectItem(this.items[0]);
        }
      },
      (error: any) => {
        console.error('Error loading items:', error);
      }
    );
  }

  // Method with side effects and no validation
  selectItem(item: any) {
    // Magic number for finding index
    this.selectedIndex = this.items.findIndex(x => x.id === item.id);
    // Update global state - tight coupling with global utils
    updateGlobalItem(item);
    this.itemSelected.emit(item);
  }

  // Scrolling with magic numbers, direct DOM manipulation, and fragile selectors
  scrollLeft() {
    // Fragile selector that breaks if styles change
    const container = document.querySelector('app-carousel div[style*="display: flex"]') as HTMLElement;
    if (container) {
      // Magic number 250 - no constant, no explanation
      container.scrollBy({ left: -250, behavior: 'smooth' });
    }
  }

  scrollRight() {
    // Duplicate code - should be refactored but legacy code doesn't do that
    const container = document.querySelector('app-carousel div[style*="display: flex"]') as HTMLElement;
    if (container) {
      container.scrollBy({ left: 250, behavior: 'smooth' });
    }
  }
}

