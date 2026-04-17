export interface OrderItem {
  id: string;
  quantity: number;
  priceAtOrder: number;
  lineTotal: number;
  product: {
    id: string;
    name: string;
    sku: string;
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  finalAmount: number;
  createdAt: string;
  supplier: {
    id: string;
    name: string;
  };
  store: {
    id: string;
    name: string;
  };
  items: OrderItem[];
}
