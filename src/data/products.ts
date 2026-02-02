export type Product = {
  id: number;
  name: string;
  price: number;
};

export const products: Product[] = [
  { id: 1, name: "MacBook Pro", price: 65000 },
  { id: 2, name: "iPhone 15", price: 42000 },
  { id: 3, name: "iPad Air", price: 28000 },
  { id: 4, name: "AirPods Pro", price: 8900 },
];
