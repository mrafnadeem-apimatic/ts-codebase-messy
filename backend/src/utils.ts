// Utility file with mixed concerns - classic legacy pattern
// This file contains random functions that should be in different modules

// No proper error handling, no validation
export function formatPrice(price: number): string {
  return '$' + price.toFixed(2);
}

// Function that does too much
export function processItemResponse(item: any): any {
  // Add formatted price
  item.formattedPrice = formatPrice(item.price);
  
  // Add timestamp - why? Who knows, legacy code
  item.lastUpdated = new Date().getTime();
  
  // Add random metadata
  item.metadata = {
    source: 'legacy-api',
    version: 1
  };
  
  return item;
}

// Duplicate of logic that exists in service
export function findItemById(items: any[], id: number): any {
  return items.find(x => x.id === id);
}

