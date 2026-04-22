export interface Product {
  id?: number;
  name: string;
  barcode: string;
  price: number;
  stock: number;
  category?: string;
  createdAt: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id?: number;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: 'cash' | 'card';
  timestamp: number;
}

export interface User {
  id?: number;
  username: string;
  pin: string;
  name: string;
  role: 'admin' | 'cashier';
}
