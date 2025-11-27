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

  // Event handler with no validation
  handleItemSelect(item: any) {
    this.selectedItem = item;
  }

  // Mixed concerns - should be in a service
  handleBuy(itemId: number) {
    if (!this.selectedItem) {
      return;
    }

    // Get the current URL for return/cancel URLs
    const baseUrl = window.location.origin + window.location.pathname;
    const returnUrl = baseUrl;
    const cancelUrl = `${baseUrl}?paypal_cancel=true`;

    // Create PayPal order
    this.itemService.createPayPalOrder(
      this.selectedItem.price.toString(),
      'USD',
      returnUrl,
      cancelUrl
    ).subscribe(
      (result: any) => {
        if (result.success && result.links) {
          // Find the approval URL
          const approvalLink = result.links.find((link: any) => link.rel === 'approve');
          if (approvalLink && approvalLink.href) {
            // Store order ID in sessionStorage for later use
            sessionStorage.setItem('paypal_order_id', result.orderId);
            // Redirect to PayPal approval page
            window.location.href = approvalLink.href;
          } else {
            alert('Failed to get PayPal approval URL');
          }
        } else {
          alert('Failed to create PayPal order: ' + (result.error || 'Unknown error'));
        }
      },
      (error: any) => {
        alert('PayPal order creation failed: ' + (error.error?.error || error.message || 'Unknown error'));
      }
    );
  }

  // Handle PayPal return from approval
  ngOnInit() {
    // Check if returning from PayPal
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const payerId = urlParams.get('PayerID');
    
    // PayPal includes token in return URL, which is the order ID
    if (token) {
      // Capture the order using the token (order ID)
      this.itemService.capturePayPalOrder(token).subscribe(
        (result: any) => {
          if (result.success) {
            alert('Payment successful! Order ID: ' + result.orderId);
            // Clean up
            sessionStorage.removeItem('paypal_order_id');
            // Remove query params from URL
            window.history.replaceState({}, document.title, window.location.pathname);
          } else {
            alert('Payment capture failed: ' + (result.error || 'Unknown error'));
          }
        },
        (error: any) => {
          alert('Payment capture failed: ' + (error.error?.error || error.message || 'Unknown error'));
        }
      );
    }
    
    // Check for cancel parameter (if we set it up)
    const paypalCancel = urlParams.get('paypal_cancel');
    if (paypalCancel) {
      alert('Payment was cancelled');
      sessionStorage.removeItem('paypal_order_id');
      // Remove query params from URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }
}

