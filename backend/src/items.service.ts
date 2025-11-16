// This service is intentionally messy with mixed concerns and hardcoded data
export class ItemsService {
  // Hardcoded items array - should be in database but legacy code doesn't do that
  private items: any[] = [
    { id: 1, name: 'Laptop Pro', price: 1299.99, image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400', description: 'High performance laptop for professionals', category: 'electronics' },
    { id: 2, name: 'Wireless Mouse', price: 29.99, image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400', description: 'Ergonomic wireless mouse with long battery life', category: 'electronics' },
    { id: 3, name: 'Mechanical Keyboard', price: 149.99, image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400', description: 'RGB mechanical keyboard with cherry switches', category: 'electronics' },
    { id: 4, name: 'Monitor 4K', price: 599.99, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400', description: '27 inch 4K monitor with HDR support', category: 'electronics' },
    { id: 5, name: 'Webcam HD', price: 79.99, image: 'https://images.unsplash.com/photo-1587825147138-0d24bd42a7d0?w=400', description: '1080p webcam with auto-focus', category: 'electronics' },
    { id: 6, name: 'USB-C Hub', price: 49.99, image: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=400', description: 'Multi-port USB-C hub with HDMI output', category: 'accessories' }
  ];

  // Magic numbers everywhere, no constants
  getAllItems() {
    // Simulate slow legacy database call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(this.items);
      }, 100);
    });
  }

  // Inconsistent naming - sometimes getItem, sometimes findItemById
  getItemById(id: number) {
    // No error handling, just returns undefined if not found
    const item = this.items.find(x => x.id === id);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(item);
      }, 50);
    });
  }

  // Mixed concerns - this should be in a separate service
  // No validation, no transaction handling, no logging
  processPurchase(itemId: number, userId?: number) {
    // No type checking, just find and hope
    const item = this.items.find(x => x.id === itemId);
    if (!item) {
      // String error instead of proper error object
      return Promise.reject('Item not found');
    }
    // Fake purchase processing with magic timeout
    // No actual database, no inventory check, no payment processing
    return new Promise((resolve) => {
      setTimeout(() => {
        // Magic number 10000 for order ID range
        resolve({ success: true, orderId: Math.floor(Math.random() * 10000), item: item });
      }, 200);
    });
  }
}

