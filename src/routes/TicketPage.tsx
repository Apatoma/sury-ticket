import { useState, useRef } from 'react';
import { useCartStore } from '../features/cart-store';
import { getProducts, addTicket, getNextTicketNumber } from '../lib/storage';
import { formatPrice, formatQuantity } from '../lib/format';
import { generateTicketPDF, getShareUrl } from '../features/pdf-generator';
import { nanoid } from 'nanoid';
import { Plus, Minus, X, ShoppingBag, ShoppingCart, Copy, Download, Share2, Star, Trash2, Check } from 'lucide-react';
import { toast } from 'sonner';
import type { Product, Ticket, BusinessProfile } from '../types';

export function TicketPage() {
  const products = getProducts();
  const profile = JSON.parse(localStorage.getItem('suryticket_profile') || '{"businessName":"","address":"","phone":"","logoUrl":null}') as BusinessProfile;
  const favorites = products.filter((p) => p.isFavorite);
  const regular = products.filter((p) => !p.isFavorite);
  const [showTicket, setShowTicket] = useState(false);
  const [ticketData, setTicketData] = useState<Ticket | null>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);

  const handleGenerate = () => {
    const store = useCartStore.getState();
    if (store.items.length === 0) { toast.error('Añade productos primero'); return; }
    setGenerating(true);
    setTimeout(() => {
      const total = store.getTotal();
      const slug = nanoid(10);
      const number = getNextTicketNumber();
      const ticketItems = store.items.map((i) => ({ productId: i.productId, productName: i.name, quantity: i.quantity, unit: i.unit, unitPrice: i.unitPrice, totalPrice: i.totalPrice }));
      const ticket: Ticket = { id: crypto.randomUUID(), number, slug, items: ticketItems, total, createdAt: Date.now() };
      addTicket(ticket);
      store.clear();
      setTicketData(ticket);
      setShowTicket(true);
      setGenerating(false);
      toast.success('Ticket generado!');
    }, 300);
  };

  const handleDownloadPDF = async () => {
    if (!ticketRef.current || !ticketData) return;
    try {
      await generateTicketPDF(ticketRef.current, `ticket-${ticketData.number}.pdf`);
      toast.success('PDF descargado');
    } catch {
      toast.error('Error al generar PDF');
    }
  };

  const handleCopyLink = () => {
    if (!ticketData) return;
    navigator.clipboard.writeText(getShareUrl(ticketData.slug));
    toast.success('Link copiado!');
  };

  const handleShare = (platform: 'whatsapp' | 'telegram') => {
    if (!ticketData) return;
    const url = getShareUrl(ticketData.slug);
    const text = `Ticket #${ticketData.number} - Total: ${formatPrice(ticketData.total)}`;
    const links = { whatsapp: `https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` };
    window.open(links[platform], '_blank');
  };

  return (
    <div className="p-4 pb-28">
      {favorites.length > 0 && (
        <>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" /> Favoritos
          </h2>
          <ProductGrid products={favorites} />
          <div className="h-6" />
        </>
      )}
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Todos los productos</h2>
      {products.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg font-medium">Sin productos todavía</p>
          <p className="text-gray-400 text-sm mt-1">Añade productos en la pestaña Productos</p>
        </div>
      ) : (
        <ProductGrid products={regular} />
      )}
      <CartFab onGenerate={handleGenerate} generating={generating} />
      {showTicket && ticketData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowTicket(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-bold text-lg">Ticket #{ticketData.number}</h3>
              <button onClick={() => setShowTicket(false)} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div ref={ticketRef} className="p-5 bg-white">
              <TicketReceipt profile={profile} ticket={ticketData} />
            </div>
            <div className="p-4 space-y-2 border-t">
              <button onClick={handleCopyLink} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition">
                <Copy className="w-4 h-4" /> Copiar Link
              </button>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={handleDownloadPDF} className="py-3 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center gap-1 text-sm font-medium transition">
                  <Download className="w-4 h-4" /> PDF
                </button>
                <button onClick={() => handleShare('whatsapp')} className="py-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-xl flex items-center justify-center gap-1 text-sm font-medium transition">
                  <Share2 className="w-4 h-4" /> WhatsApp
                </button>
                <button onClick={() => handleShare('telegram')} className="py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-xl flex items-center justify-center gap-1 text-sm font-medium transition">
                  <Share2 className="w-4 h-4" /> Telegram
                </button>
              </div>
              <button onClick={() => setShowTicket(false)} className="w-full py-3 border border-gray-200 hover:bg-gray-50 rounded-xl text-sm font-medium transition">
                Nuevo Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);
  const [showWeight, setShowWeight] = useState(false);
  const [quantity, setQuantity] = useState<number>(product.unit === 'kg' ? 0.5 : 1);
  const price = Math.round(product.pricePerUnit * quantity * 100) / 100;

  const handleAdd = () => {
    addItem(product, quantity);
    toast.success(`${product.name} añadido`);
    setShowWeight(false);
    if (navigator.vibrate) navigator.vibrate(30);
  };

  return (
    <>
      <button onClick={() => { setShowWeight(true); setQuantity(product.unit === 'kg' ? 0.5 : 1); }} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden active:scale-95 transition-transform text-left">
        <div className="aspect-square bg-gray-100 relative overflow-hidden">
          {product.photoUrl ? (
            <img src={product.photoUrl} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300"><ShoppingBag className="w-10 h-10" /></div>
          )}
          {product.isFavorite && <Star className="absolute top-2 right-2 w-5 h-5 fill-yellow-400 text-yellow-400 drop-shadow" />}
        </div>
        <div className="p-3">
          <p className="font-medium text-gray-900 text-sm leading-tight truncate">{product.name}</p>
          <p className="text-green-600 font-bold text-lg mt-1">{formatPrice(product.pricePerUnit)}<span className="text-xs font-normal text-gray-500">/{product.unit === 'ud' ? 'ud' : product.unit}</span></p>
        </div>
      </button>
      {showWeight && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={() => setShowWeight(false)}>
          <div className="bg-white w-full sm:w-96 sm:rounded-2xl rounded-t-2xl p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">{product.name}</h3>
              <button onClick={() => setShowWeight(false)} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            {product.photoUrl && <img src={product.photoUrl} alt={product.name} className="w-24 h-24 object-cover rounded-xl mx-auto mb-4" />}
            <div className="flex items-center justify-center gap-4 mb-4">
              <button onClick={() => setQuantity(Math.max(0.01, +(quantity - (product.unit === 'kg' ? 0.1 : 1)).toFixed(product.unit === 'kg' ? 2 : 0)))} className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200 transition">
                <Minus className="w-6 h-6 text-gray-700" />
              </button>
              <input type="number" value={quantity} onChange={(e) => setQuantity(Math.max(0.01, parseFloat(e.target.value) || 0.01))} className="w-28 text-center text-3xl font-bold border-b-2 border-green-500 py-1 outline-none bg-transparent" step={product.unit === 'kg' ? 0.1 : 1} min={0.01} />
              <button onClick={() => setQuantity(+(quantity + (product.unit === 'kg' ? 0.1 : 1)).toFixed(product.unit === 'kg' ? 2 : 0))} className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200 transition">
                <Plus className="w-6 h-6 text-gray-700" />
              </button>
            </div>
            <p className="text-center text-gray-500 text-sm mb-1">{formatQuantity(quantity, product.unit)}</p>
            <p className="text-center text-3xl font-bold text-green-600 mb-5">{formatPrice(price)}</p>
            <button onClick={handleAdd} className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-xl transition shadow-md">
              Añadir al ticket
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function CartFab({ onGenerate, generating }: { onGenerate: () => void; generating: boolean }) {
  const items = useCartStore((s) => s.items);
  const total = useCartStore((s) => s.getTotal());
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const [open, setOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <>
      <button onClick={() => setOpen(true)} className="fixed bottom-20 right-4 w-14 h-14 bg-green-600 hover:bg-green-700 text-white rounded-full shadow-lg flex items-center justify-center z-40 transition active:scale-95">
        <ShoppingCart className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{items.length}</span>
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end" onClick={() => setOpen(false)}>
          <div className="bg-white w-full rounded-t-2xl shadow-xl max-h-[70vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-bold text-lg">Ticket actual</h3>
              <button onClick={() => setOpen(false)} className="p-1 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                  {item.photoUrl ? <img src={item.photoUrl} alt={item.name} className="w-12 h-12 rounded-lg object-cover" /> : <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center"><ShoppingBag className="w-5 h-5 text-gray-400" /></div>}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">{formatQuantity(item.quantity, item.unit)} x {formatPrice(item.unitPrice)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQuantity(item.productId, +(item.quantity - (item.unit === 'kg' ? 0.1 : 1)).toFixed(item.unit === 'kg' ? 2 : 0))} className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                    <button onClick={() => updateQuantity(item.productId, +(item.quantity + (item.unit === 'kg' ? 0.1 : 1)).toFixed(item.unit === 'kg' ? 2 : 0))} className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center"><Plus className="w-3 h-3" /></button>
                    <button onClick={() => removeItem(item.productId)} className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center ml-1"><Trash2 className="w-3 h-3 text-red-600" /></button>
                  </div>
                  <p className="font-bold text-green-600 text-sm whitespace-nowrap">{formatPrice(item.totalPrice)}</p>
                </div>
              ))}
            </div>
            <div className="p-4 border-t space-y-3">
              <div className="flex items-center justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-green-600">{formatPrice(total)}</span>
              </div>
              <button onClick={() => { setOpen(false); onGenerate(); }} disabled={generating} className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold text-lg rounded-xl transition disabled:opacity-50 shadow-md flex items-center justify-center gap-2">
                {generating ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generando...</> : <><Check className="w-5 h-5" /> Generar Ticket</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function TicketReceipt({ profile, ticket }: { profile: BusinessProfile; ticket: Ticket }) {
  return (
    <div className="text-center">
      <h2 className="text-xl font-bold">{profile.businessName || 'Mi Negocio'}</h2>
      {profile.address && <p className="text-sm text-gray-500">{profile.address}</p>}
      {profile.phone && <p className="text-sm text-gray-500">{profile.phone}</p>}
      <div className="border-t border-dashed border-gray-300 my-3" />
      <p className="text-sm text-gray-500">Ticket #{ticket.number}</p>
      <p className="text-xs text-gray-400">{new Date(ticket.createdAt).toLocaleString('es-ES')}</p>
      <div className="border-t border-dashed border-gray-300 my-3" />
      <div className="space-y-1 text-sm">
        {ticket.items.map((item, i) => (
          <div key={i} className="flex justify-between gap-2">
            <span className="text-left flex-1 truncate">{item.productName}</span>
            <span className="text-gray-500 whitespace-nowrap">{formatQuantity(item.quantity, item.unit)}</span>
            <span className="font-medium whitespace-nowrap">{formatPrice(item.totalPrice)}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-dashed border-gray-300 my-3" />
      <div className="flex justify-between text-xl font-bold">
        <span>TOTAL</span>
        <span>{formatPrice(ticket.total)}</span>
      </div>
      <p className="text-xs text-gray-400 mt-4">¡Gracias por su compra!</p>
    </div>
  );
}
