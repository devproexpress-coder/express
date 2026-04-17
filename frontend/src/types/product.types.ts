export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  price: number;
  promotionPrice?: number | null;
  quantity: number;
  unit?: string | null;
  image?: string | null;
  supplier?: {
    id: string;
    name: string;
    city?: string | null;
    country?: string | null;
  };
}
