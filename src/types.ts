export interface Product {
  id: number;
  name: string;
  category: 'cat' | 'dog';
  price: number;
  oldPrice?: number;
  rating: number;
  imageUrl: string;
  brand: string;
  age: 'puppy' | 'adult' | 'senior';
  description: string;
}

export interface User {
  id: number;
  email: string;
  role: 'CLIENT' | 'ADMIN';
}

export interface CartItem {
  product: Product;
  quantity: number;
}