export function formatPrice(value: number): string {
  return value.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
}

export function formatQuantity(quantity: number, unit: string): string {
  if (unit === 'kg') return `${quantity.toFixed(3)} kg`;
  if (unit === 'ud') return `${Math.round(quantity)} ud`;
  if (unit === 'litro') return `${quantity.toFixed(2)} L`;
  return `${quantity} ${unit}`;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
