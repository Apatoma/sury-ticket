import { useState } from 'react';
import { getTickets, getTicketBySlug } from '../lib/storage';
import { formatPrice, formatDate } from '../lib/format';
import { getShareUrl } from '../features/pdf-generator';
import { Copy, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import type { Ticket } from '../types';

export function HistoryPage() {
  const [tickets, setTickets] = useState(getTickets);

  const copyLink = (slug: string) => {
    navigator.clipboard.writeText(getShareUrl(slug));
    toast.success('Link copiado');
  };

  return (
    <div className="p-4 pb-28">
      <h2 className="text-lg font-bold mb-4">Historial de Tickets</h2>
      {tickets.length === 0 ? (
        <div className="text-center py-16">
          <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No hay tickets todavía</p>
          <p className="text-gray-400 text-sm mt-1">Los tickets que generes aparecerán aquí</p>
        </div>
      ) : (
        <div className="space-y-2">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-lg">Ticket #{ticket.number}</p>
                  <p className="text-sm text-gray-500">{formatDate(ticket.createdAt)}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{ticket.items.length} artículo{ticket.items.length !== 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-green-600">{formatPrice(ticket.total)}</p>
                  <button onClick={() => copyLink(ticket.slug)} className="text-xs text-green-600 hover:underline flex items-center gap-0.5 mt-1 ml-auto">
                    <Copy className="w-3 h-3" /> Compartir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
