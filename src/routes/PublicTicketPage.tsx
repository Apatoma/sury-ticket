import { getTicketBySlug } from '../lib/storage';
import { formatPrice, formatDate, formatQuantity } from '../lib/format';
import { generateTicketPDF } from '../features/pdf-generator';
import { Download, Receipt } from 'lucide-react';
import { useRef } from 'react';
import { toast } from 'sonner';
import type { BusinessProfile } from '../types';

interface Props {
  slug: string;
}

export function PublicTicketPage({ slug }: Props) {
  const ticket = getTicketBySlug(slug);
  const profile: BusinessProfile = JSON.parse(localStorage.getItem('suryticket_profile') || '{"businessName":"","address":"","phone":"","logoUrl":null}');
  const ticketRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!ticketRef.current || !ticket) return;
    try {
      await generateTicketPDF(ticketRef.current, `ticket-${ticket.number}.pdf`);
    } catch {
      toast.error('Error al generar PDF');
    }
  };

  if (!ticket) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-700">Ticket no encontrado</h1>
          <p className="text-gray-500 mt-1">Este enlace no es válido o ha expirado.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-sm mx-auto">
        <div ref={ticketRef} className="bg-white rounded-2xl shadow-lg p-6">
          <div className="text-center">
            <h2 className="text-xl font-bold">{profile.businessName || 'Mi Negocio'}</h2>
            {profile.address && <p className="text-sm text-gray-500">{profile.address}</p>}
            {profile.phone && <p className="text-sm text-gray-500">{profile.phone}</p>}
          </div>
          <div className="border-t border-dashed border-gray-300 my-4" />
          <div className="text-center mb-3">
            <p className="text-sm text-gray-500">Ticket #{ticket.number}</p>
            <p className="text-xs text-gray-400">{formatDate(ticket.createdAt)}</p>
          </div>
          <div className="border-t border-dashed border-gray-300 my-3" />
          <div className="space-y-2 text-sm">
            {ticket.items.map((item, i) => (
              <div key={i} className="flex justify-between gap-2">
                <span className="text-left flex-1 truncate">{item.productName}</span>
                <span className="text-gray-500 whitespace-nowrap">{formatQuantity(item.quantity, item.unit)}</span>
                <span className="font-medium whitespace-nowrap">{formatPrice(item.totalPrice)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-dashed border-gray-300 my-4" />
          <div className="flex justify-between text-2xl font-bold">
            <span>TOTAL</span>
            <span className="text-green-600">{formatPrice(ticket.total)}</span>
          </div>
          <p className="text-center text-xs text-gray-400 mt-4">¡Gracias por su compra!</p>
        </div>
        <button onClick={handleDownload} className="w-full mt-4 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition shadow-md">
          <Download className="w-4 h-4" /> Descargar PDF
        </button>
      </div>
    </div>
  );
}
