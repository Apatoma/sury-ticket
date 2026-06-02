import { useState } from 'react';
import { TicketPage } from './TicketPage';
import { ProductsPage } from './ProductsPage';
import { HistoryPage } from './HistoryPage';
import { SettingsPage } from './SettingsPage';
import { ShoppingCart, Package, History, Settings } from 'lucide-react';
import { useCartStore } from '../features/cart-store';

type Tab = 'ticket' | 'products' | 'history' | 'settings';

interface Props {
  navigate: (to: string) => void;
}

export function AppLayout({ navigate }: Props) {
  const [tab, setTab] = useState<Tab>('ticket');
  const itemCount = useCartStore((s) => s.getItemCount());

  const handleLogout = () => {
    localStorage.removeItem('suryticket_current_user');
    navigate('/login');
  };

  const tabs: { id: Tab; label: string; icon: typeof ShoppingCart }[] = [
    { id: 'ticket', label: 'Ticket', icon: ShoppingCart },
    { id: 'products', label: 'Productos', icon: Package },
    { id: 'history', label: 'Historial', icon: History },
    { id: 'settings', label: 'Ajustes', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-green-600 text-white px-4 py-3 flex items-center justify-between shadow-md sticky top-0 z-50">
        <h1 className="text-lg font-bold tracking-tight">SuryTicket</h1>
        <button onClick={handleLogout} className="text-sm text-green-100 hover:text-white transition">Salir</button>
      </header>
      <main className="flex-1 overflow-y-auto pb-20">
        {tab === 'ticket' && <TicketPage />}
        {tab === 'products' && <ProductsPage />}
        {tab === 'history' && <HistoryPage />}
        {tab === 'settings' && <SettingsPage />}
      </main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex items-center justify-around py-2 px-2 z-50">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)} className={`flex flex-col items-center gap-0.5 px-3 py-1 transition ${tab === id ? 'text-green-600' : 'text-gray-500 hover:text-green-600'}`}>
            <div className="relative">
              <Icon className="w-5 h-5" />
              {id === 'ticket' && itemCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{itemCount}</span>
              )}
            </div>
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
