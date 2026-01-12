export enum ItemType {
  Bracelet = 'Bracelet',
  Pendant = 'Pendant',
  Necklace = 'Necklace',
  Earring = 'Earring',
  Ring = 'Ring',
  Other = 'Other'
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'Admin' | 'Staff';
}

export interface JewelryEntry {
  id: string;
  userId: string; // The user who registered this entry
  itemType: ItemType;
  weightGrams: number;
  pairsCount?: number; // Only for Earrings
  date: string;
  details: string;
  photoBase64?: string;
  valuation: number; // Added for Billing Insight context
  createdAt: number;
}

export interface BillingStats {
  totalItems: number;
  totalWeight: number;
  totalValuation: number;
}