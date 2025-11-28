export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stockQuantity: number;
  category: Category;


  oldPrice?: number;
  rating?: number;
  brand?: string;
  age?: 'puppy' | 'adult' | 'senior';
}

export interface User {
  id: number;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface CartItem {
  product: Product;
  quantity: number;
}