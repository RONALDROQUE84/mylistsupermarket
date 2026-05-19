export interface Variation {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  variations: Variation[];
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  products: Product[];
}

export interface ListItem {
  id: string;
  productId: string;
  variationId: string;
  productName: string;
  variationName: string;
  categoryName: string;
  checked: boolean;
  addedAt: number;
  quantity: number;
}

export interface ShoppingList {
  id: string;
  items: ListItem[];
  type: 'monthly' | 'biweekly' | 'custom';
  createdAt: number;
  totalValue?: number;
  paymentMethod?: string;
}

export interface EventExpense {
  id: string;
  payerId: string;
  payerName: string;
  itemName: string;
  amount: number;
  quantity?: string;
  createdAt: number;
}

export interface EventMember {
  id: string;
  name: string;
  pixKey?: string;
}

export interface Event {
  id: string;
  name: string;
  type: 'churras' | 'festa' | 'viagem' | 'outros';
  creatorId: string;
  creatorName: string;
  members: EventMember[];
  expenses: EventExpense[];
  itemsNeeded: string[];
  totalAmount: number;
  createdAt: number;
}
