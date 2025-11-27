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
      
      <!-- Update Order Form -->
      <div *ngIf="showUpdateForm" style="padding: 20px; background: #f9f9f9; border-top: 2px solid #007bff; margin-top: 20px;">
        <h3 style="margin-bottom: 15px; color: #333;">Update Shipping Address (Optional)</h3>
        <div style="display: flex; flex-direction: column; gap: 10px; max-width: 500px;">
          <input 
            type="text" 
            [(ngModel)]="shippingAddress.addressLine1" 
            placeholder="Street Address"
            style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
          <input 
            type="text" 
            [(ngModel)]="shippingAddress.adminArea2" 
            placeholder="City"
            style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
          <input 
            type="text" 
            [(ngModel)]="shippingAddress.adminArea1" 
            placeholder="State"
            style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
          <input 
            type="text" 
            [(ngModel)]="shippingAddress.postalCode" 
            placeholder="Postal Code"
            style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
          <input 
            type="text" 
            [(ngModel)]="shippingAddress.countryCode" 
            placeholder="Country Code (e.g., US)"
            style="padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
          <div style="display: flex; gap: 10px; margin-top: 10px;">
            <button 
              (click)="updateOrder()"
              style="padding: 10px 20px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">
              Update & Continue
            </button>
            <button 
              (click)="skipUpdate()"
              style="padding: 10px 20px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">
              Skip & Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AppComponent implements OnInit {
  // No type safety, using any
  selectedItem: any = null;
  currentOrderId: string | null = null;
  approvalUrl: string | null = null;
  showUpdateForm: boolean = false;
  shippingAddress: any = {
    addressLine1: '',
    adminArea2: '',
    adminArea1: '',
    postalCode: '',
    countryCode: 'US'
  };

  constructor(private itemService: ItemService) {}

  // Event handler with no validation
  handleItemSelect(item: any) {
    this.selectedItem = item;
    this.currentOrderId = null;
    this.approvalUrl = null;
    this.showUpdateForm = false;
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

    // Create items array for PayPal
    const items = [{
      name: this.selectedItem.name,
      unitAmount: {
        currencyCode: 'USD',
        value: this.selectedItem.price.toString()
      },
      quantity: '1',
      description: this.selectedItem.description,
      category: 'PHYSICAL_GOODS'
    }];

    // Create PayPal order
    this.itemService.createPayPalOrder(
      this.selectedItem.price.toString(),
      'USD',
      returnUrl,
      cancelUrl,
      items
    ).subscribe(
      (result: any) => {
        console.log('Create order result:', result);
        if (result.success && result.orderId) {
          // Store order ID for updating before approval
          this.currentOrderId = result.orderId;
          sessionStorage.setItem('paypal_order_id', result.orderId);
          
          // Store approval URL if available in links
          if (result.links && result.links.length > 0) {
            console.log('Order links:', result.links);
            const approvalLink = result.links.find((link: any) => link.rel === 'approve');
            if (approvalLink && approvalLink.href) {
              this.approvalUrl = approvalLink.href;
              sessionStorage.setItem('paypal_approval_url', approvalLink.href);
              console.log('Approval URL stored:', approvalLink.href);
            } else {
              console.warn('Approval link not found in response');
            }
          } else {
            console.warn('No links in order response');
          }
          
          // Show update form instead of redirecting immediately
          this.showUpdateForm = true;
        } else {
          alert('Failed to create PayPal order: ' + (result.error || 'Unknown error'));
        }
      },
      (error: any) => {
        alert('PayPal order creation failed: ' + (error.error?.error || error.message || 'Unknown error'));
      }
    );
  }

  // Update order before approval
  updateOrder() {
    if (!this.currentOrderId) {
      alert('Order ID is missing');
      return;
    }

    // Convert camelCase to snake_case for PayPal API and only include non-empty fields
    const addressValue: any = {};
    if (this.shippingAddress.addressLine1) {
      addressValue.address_line_1 = this.shippingAddress.addressLine1;
    }
    if (this.shippingAddress.adminArea2) {
      addressValue.admin_area_2 = this.shippingAddress.adminArea2;
    }
    if (this.shippingAddress.adminArea1) {
      addressValue.admin_area_1 = this.shippingAddress.adminArea1;
    }
    if (this.shippingAddress.postalCode) {
      addressValue.postal_code = this.shippingAddress.postalCode;
    }
    if (this.shippingAddress.countryCode) {
      addressValue.country_code = this.shippingAddress.countryCode;
    }

    // Validate that we have at least some address fields
    if (Object.keys(addressValue).length === 0) {
      alert('Please enter at least one address field');
      return;
    }

    const updates = [{
      op: 'replace',
      path: "/purchase_units/@reference_id=='default'/shipping/address",
      value: addressValue
    }];

    console.log('Updating order with:', updates);
    this.itemService.updatePayPalOrder(this.currentOrderId, updates).subscribe(
      (result: any) => {
        console.log('Update order result:', result);
        if (result.success) {
          alert('Order updated successfully!');
          // After update, proceed to PayPal approval
          this.proceedToPayPal();
        } else {
          const errorMsg = result.error || result.message || 'Unknown error';
          console.error('Update failed:', errorMsg);
          alert('Failed to update order: ' + errorMsg);
        }
      },
      (error: any) => {
        const errorMsg = error.error?.message || error.error?.error || error.message || 'Unknown error';
        console.error('Update order error:', error);
        alert('Order update failed: ' + errorMsg);
      }
    );
  }

  // Proceed to PayPal approval
  proceedToPayPal() {
    console.log('Proceeding to PayPal, approvalUrl:', this.approvalUrl);
    
    // Use stored approval URL if available
    if (this.approvalUrl) {
      console.log('Redirecting to:', this.approvalUrl);
      window.location.href = this.approvalUrl;
      return;
    }

    // Fallback: try to get from sessionStorage
    const storedUrl = sessionStorage.getItem('paypal_approval_url');
    if (storedUrl) {
      console.log('Using stored approval URL:', storedUrl);
      window.location.href = storedUrl;
      return;
    }

    // Last resort: fetch order details to get approval URL
    if (!this.currentOrderId) {
      alert('Order ID is missing');
      return;
    }

    console.log('Fetching order details for approval URL...');
    // Get approval URL from order details
    this.itemService.getPayPalOrderDetails(this.currentOrderId).subscribe(
      (result: any) => {
        console.log('Order details result:', result);
        if (result.success && result.order && result.order.links) {
          const approvalLink = result.order.links.find((link: any) => link.rel === 'approve');
          if (approvalLink && approvalLink.href) {
            console.log('Found approval URL:', approvalLink.href);
            window.location.href = approvalLink.href;
          } else {
            console.error('Approval link not found in order details');
            alert('Failed to get PayPal approval URL from order details');
          }
        } else {
          console.error('Failed to get order details or links missing');
          alert('Failed to get order details');
        }
      },
      (error: any) => {
        console.error('Error fetching order details:', error);
        alert('Failed to get order details: ' + (error.error?.error || error.message || 'Unknown error'));
      }
    );
  }

  // Skip update and proceed directly to PayPal
  skipUpdate() {
    this.proceedToPayPal();
  }

  // Handle PayPal return from approval
  ngOnInit() {
    // Check if returning from PayPal
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const payerId = urlParams.get('PayerID');
    
    // PayPal includes token in return URL, which is the order ID
    if (token) {
      // Authorize the order using the token (order ID)
      this.itemService.authorizePayPalOrder(token).subscribe(
        (result: any) => {
          if (result.success) {
            alert('Payment authorized successfully! Order ID: ' + result.orderId);
            // Clean up
            sessionStorage.removeItem('paypal_order_id');
            sessionStorage.removeItem('paypal_approval_url');
            this.currentOrderId = null;
            this.approvalUrl = null;
            this.showUpdateForm = false;
            // Remove query params from URL
            window.history.replaceState({}, document.title, window.location.pathname);
          } else {
            alert('Payment authorization failed: ' + (result.error || 'Unknown error'));
          }
        },
        (error: any) => {
          alert('Payment authorization failed: ' + (error.error?.error || error.message || 'Unknown error'));
        }
      );
    }
    
    // Check for cancel parameter (if we set it up)
    const paypalCancel = urlParams.get('paypal_cancel');
    if (paypalCancel) {
      alert('Payment was cancelled');
      sessionStorage.removeItem('paypal_order_id');
      sessionStorage.removeItem('paypal_approval_url');
      this.currentOrderId = null;
      this.approvalUrl = null;
      this.showUpdateForm = false;
      // Remove query params from URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }
}

