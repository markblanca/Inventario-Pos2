
export enum ItemType {
  PRODUCT = 'PRODUCT',
  SERVICE = 'SERVICE'
}

export interface Product {
  id: string;
  name: string;
  description: string;
  purchasePrice: number;
  salePrice: number;
  customPrice: number;
  stock: number;
  isPersonalizable: boolean;
  category: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
}

export interface SaleItem {
  id: string;
  itemId: string;
  name: string;
  type: ItemType;
  quantity: number;
  unitPrice: number;
  total: number;
  isCustomized: boolean;
}

export interface Sale {
  id: string;
  date: string; // ISO String
  items: SaleItem[];
  total: number;
  paymentMethod: 'cash' | 'card' | 'transfer';
  customerName?: string;
}

export interface CashClose {
  id: string;
  date: string;
  totalSales: number;
  salesCount: number;
  cashTotal: number;
  cardTotal: number;
  transferTotal: number;
  notes: string;
}

export type View = 'dashboard' | 'inventory' | 'services' | 'pos' | 'history' | 'cashclose';
