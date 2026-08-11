export interface Event {
  id: string;
  name: string;
  date: string;
  location: string;
  description?: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  calendarEventId?: string; // Google Calendar ID
  imageUrl?: string;
}

export interface SocialLinks {
  website?: string;
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  whatsapp?: string;
}

export interface FormConfig {
  requireName: boolean;
  requirePhone: boolean;
  requireCompany: boolean;
  requireDesignation: boolean;
  requireLocation: boolean; // Country, State, City
  requireBudget: boolean;
  requireRequirement: boolean;
  requireProductInterest: boolean;
  requirePurchaseTimeline: boolean;
  themeColor?: string;
}

export interface Booth {
  id: string;
  eventId: string;
  name: string;
  description?: string;
  representative: string;
  formConfig?: FormConfig;
  socialLinks?: SocialLinks;
  logoUrl?: string;
  linkedProductIds?: string[];
}

export interface Product {
  id: string;
  boothId?: string; // Optional for backward compatibility, but products are now global
  name: string;
  description?: string;
  fileUrl?: string; // Catalog link (PDF/Video)
  imageUrl?: string; // Product image
  address?: string; // Address info if applicable
}

export interface Lead {
  id: string;
  timestamp: string;
  eventId: string;
  boothId: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  designation: string;
  country: string;
  state: string;
  city: string;
  budget: string;
  requirement: string;
  productInterest: string; // Product ID or Name
  purchaseTimeline: string;
  notes: string;
  consent: boolean;
  qrSource: string;
  salesperson: string;
  status: 'new' | 'contacted' | 'qualified' | 'lost';
  followUpDate?: string;
}

export type UserRole = 'owner' | 'manager' | 'salesperson';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Note {
  id: string;
  text: string;
  color: string;
  isImportant: boolean;
  createdAt: string;
  isExpense?: boolean;
  amount?: string;
  eventContext?: string;
}

export interface AppState {
  currentUser: User;
  events: Event[];
  booths: Booth[];
  products: Product[];
  leads: Lead[];
  notes: Note[];
  webhookUrl: string; // The Google Apps Script webhook
}
