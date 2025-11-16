// Global utility file with mixed concerns and no organization
// This file does everything - classic legacy pattern

// Global state - should be in a service but legacy code uses globals
export let globalSelectedItem: any = null;
export let globalPurchaseHistory: any[] = [];

// Utility function with side effects
export function updateGlobalItem(item: any) {
  globalSelectedItem = item;
  // Side effect - also updates localStorage without proper error handling
  try {
    localStorage.setItem('lastSelectedItem', JSON.stringify(item));
  } catch (e) {
    // Silent failure - classic legacy behavior
  }
}

// Function with too many responsibilities
export function processItemData(item: any) {
  // Format price
  const formattedPrice = '$' + item.price.toFixed(2);
  
  // Update global state
  updateGlobalItem(item);
  
  // Add to history
  globalPurchaseHistory.push({
    itemId: item.id,
    timestamp: new Date().getTime(),
    // Magic number for max history
    ...(globalPurchaseHistory.length > 10 ? globalPurchaseHistory.shift() : null)
  });
  
  // Return formatted data
  return {
    ...item,
    formattedPrice: formattedPrice
  };
}

// Duplicate logic that exists elsewhere
export function findItemById(items: any[], id: number) {
  return items.find(x => x.id === id);
}

