import { useState, useEffect, useCallback } from 'react';
import { LoginPage } from './routes/LoginPage';
import { SignupPage } from './routes/SignupPage';
import { AppLayout } from './routes/AppLayout';
import { PublicTicketPage } from './routes/PublicTicketPage';

type Route = 'login' | 'signup' | 'app' | 'ticket';

function getRoute(): { page: Route; slug?: string } {
  const hash = window.location.hash.slice(1) || '/';
  if (hash.startsWith('/t/')) return { page: 'ticket', slug: hash.slice(3) };
  if (hash === '/signup') return { page: 'signup' };
  if (hash === '/login') return { page: 'login' };
  return { page: 'app' };
}

export function App() {
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((to: string) => {
    window.location.hash = to;
  }, []);

  if (route.page === 'ticket') {
    return <PublicTicketPage slug={route.slug || ''} />;
  }

  const onboarded = localStorage.getItem('suryticket_onboarded') === 'true';

  if (!onboarded && route.page !== 'signup') {
    return <OnboardingPage onDone={() => { localStorage.setItem('suryticket_onboarded', 'true'); navigate('/'); }} />;
  }

  if (route.page === 'login') return <LoginPage navigate={navigate} />;
  if (route.page === 'signup') return <SignupPage navigate={navigate} />;
  return <AppLayout navigate={navigate} />;
}

function OnboardingPage({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  const handleSave = () => {
    localStorage.setItem('suryticket_profile', JSON.stringify({ businessName: name, address, phone, logoUrl: null }));
    onDone();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-2xl mb-4 shadow-lg">
            <span className="text-3xl">🎫</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">SuryTicket</h1>
          <p className="text-gray-600 text-sm mt-1">Tu generador de tickets</p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-6">
          {step === 0 && (
            <div className="text-center">
              <h2 className="text-xl font-bold mb-2">¡Bienvenido!</h2>
              <p className="text-gray-500 mb-6">Vamos a configurar tu negocio en un momento.</p>
              <button onClick={() => setStep(1)} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition shadow-md">
                Empezar
              </button>
            </div>
          )}
          {step === 1 && (
            <div>
              <h2 className="text-lg font-bold mb-4">Datos de tu negocio</h2>
              <div className="space-y-3">
                <input type="text" placeholder="Nombre del negocio" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
                <input type="text" placeholder="Dirección (opcional)" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
                <input type="tel" placeholder="Teléfono (opcional)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
              </div>
              <button onClick={handleSave} className="w-full mt-5 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition shadow-md">
                Guardar y continuar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
