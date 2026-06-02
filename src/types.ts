export interface Product {
  id: string;
  name: string;
  pricePerUnit: number;
  unit: 'ud' | 'kg' | 'litro';
  photoUrl: string | null;
  category: string;
  isFavorite: boolean;
  createdAt: number;
}

export interface TicketItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface Ticket {
  id: string;
  number: number;
  slug: string;
  items: TicketItem[];
  total: number;
  createdAt: number;
}

export interface BusinessProfile {
  businessName: string;
  address: string;
  phone: string;
  logoUrl: string | null;
}
