import type { Product, Ticket, BusinessProfile } from '../types';

const KEYS = {
  products: 'suryticket_products',
  tickets: 'suryticket_tickets',
  profile: 'suryticket_profile',
  ticketCounter: 'suryticket_counter',
} as const;

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Products
export function getProducts(): Product[] {
  return load<Product[]>(KEYS.products, []);
}

export function saveProducts(products: Product[]) {
  save(KEYS.products, products);
}

export function addProduct(product: Product) {
  const products = getProducts();
  products.push(product);
  saveProducts(products);
}

export function updateProduct(id: string, updates: Partial<Product>) {
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx >= 0) {
    products[idx] = { ...products[idx], ...updates };
    saveProducts(products);
  }
}

export function deleteProduct(id: string) {
  saveProducts(getProducts().filter((p) => p.id !== id));
}

// Tickets
export function getTickets(): Ticket[] {
  return load<Ticket[]>(KEYS.tickets, []);
}

export function saveTickets(tickets: Ticket[]) {
  save(KEYS.tickets, tickets);
}

export function addTicket(ticket: Ticket) {
  const tickets = getTickets();
  tickets.unshift(ticket);
  saveTickets(tickets);
}

export function getTicketBySlug(slug: string): Ticket | undefined {
  return getTickets().find((t) => t.slug === slug);
}

export function getNextTicketNumber(): number {
  const n = load<number>(KEYS.ticketCounter, 0) + 1;
  save(KEYS.ticketCounter, n);
  return n;
}

// Profile
export function getProfile(): BusinessProfile {
  return load<BusinessProfile>(KEYS.profile, { businessName: '', address: '', phone: '', logoUrl: null });
}

export function saveProfile(profile: BusinessProfile) {
  save(KEYS.profile, profile);
}
