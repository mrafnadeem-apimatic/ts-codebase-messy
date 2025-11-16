import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';

// Messy detail component with inline styles and mixed concerns
@Component({
  selector: 'app-item-detail',
  template: `
    <div style="height: 100%; display: flex; padding: 40px; background: #fafafa;">
      <div *ngIf="item" style="display: flex; width: 100%; gap: 40px; align-items: center;">
        <!-- Image section - magic numbers for sizing -->
        <div style="flex: 0 0 45%;">
          <img 
            [src]="item.image" 
            [alt]="item.name" 
            style="width: 100%; max-width: 500px; height: auto; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
        </div>
        
        <!-- Details section - inconsistent styling -->
        <div style="flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 20px;">
          <h1 style="font-size: 32px; color: #333; margin-bottom: 10px;">{{ item.name }}</h1>
          <p style="font-size: 18px; color: #666; line-height: 1.6;">{{ item.description }}</p>
          <div style="margin-top: 20px;">
            <span style="font-size: 14px; color: #999; text-transform: uppercase; letter-spacing: 1px;">Category:</span>
            <span style="font-size: 16px; color: #555; margin-left: 8px;">{{ item.category }}</span>
          </div>
          <div style="margin-top: 10px;">
            <span style="font-size: 24px; font-weight: bold; color: #007bff;">{{ '$' + item.price }}</span>
          </div>
          
          <!-- Buy button with inline event handler -->
          <button 
            (click)="handleBuyClick()"
            [disabled]="isProcessing"
            style="margin-top: 30px; padding: 15px 40px; font-size: 18px; font-weight: bold; background: #007bff; color: white; border: none; border-radius: 6px; cursor: pointer; transition: background 0.3s; max-width: 200px;"
            [style.background]="isProcessing ? '#ccc' : '#007bff'"
            [style.cursor]="isProcessing ? 'not-allowed' : 'pointer'">
            {{ isProcessing ? 'Processing...' : 'Buy Now' }}
          </button>
          
          <!-- Success message - no proper state management -->
          <div *ngIf="showSuccess" style="margin-top: 20px; padding: 15px; background: #d4edda; color: #155724; border-radius: 4px; border: 1px solid #c3e6cb;">
            Purchase successful! Thank you for your order.
          </div>
        </div>
      </div>
      
      <!-- Empty state - magic string -->
      <div *ngIf="!item" style="width: 100%; text-align: center; color: #999; font-size: 18px; padding-top: 100px;">
        Select an item from the carousel above to view details
      </div>
    </div>
  `,
  styles: []
})
export class ItemDetailComponent implements OnChanges {
  // No type safety
  @Input() item: any = null;
  @Output() buyClicked = new EventEmitter<number>();
  
  // State variables with no proper state management
  isProcessing: boolean = false;
  showSuccess: boolean = false;

  // Lifecycle hook with side effects
  ngOnChanges(changes: SimpleChanges) {
    // Reset state when item changes - magic behavior
    if (changes['item'] && !changes['item'].firstChange) {
      this.showSuccess = false;
      this.isProcessing = false;
    }
  }

  // Event handler with no validation and magic timeouts
  handleBuyClick() {
    if (!this.item || this.isProcessing) {
      return;
    }
    
    this.isProcessing = true;
    this.showSuccess = false;
    
    // Emit event - parent handles the actual purchase
    // No proper callback mechanism, just emit and hope for the best
    this.buyClicked.emit(this.item.id);
    
    // Magic timeout - assumes purchase will complete in 500ms
    // No actual coordination with parent component
    setTimeout(() => {
      this.isProcessing = false;
      // Show success regardless of actual API response - classic legacy behavior
      this.showSuccess = true;
      // Auto-hide success message after magic number of seconds
      setTimeout(() => {
        this.showSuccess = false;
      }, 3000);
    }, 500);
  }
}

