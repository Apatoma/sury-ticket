import { useState } from 'react';
import { Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  navigate: (to: string) => void;
}

export function LoginPage({ navigate }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const users = JSON.parse(localStorage.getItem('suryticket_users') || '[]');
    const user = users.find((u: { email: string; password: string }) => u.email === email && u.password === password);
    setLoading(false);
    if (!user) { toast.error('Email o contraseña incorrectos'); return; }
    localStorage.setItem('suryticket_current_user', JSON.stringify(user));
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-2xl mb-4 shadow-lg">
            <span className="text-3xl">🎫</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">SuryTicket</h1>
          <p className="text-gray-600 text-sm mt-1">Genera tickets para tu negocio</p>
        </div>
        <form onSubmit={handleLogin} className="bg-white rounded-2xl shadow-xl p-6 space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition" />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition disabled:opacity-50 shadow-md">
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
          <p className="text-center text-sm text-gray-500">
            ¿No tienes cuenta?{' '}
            <button onClick={() => navigate('/signup')} className="text-green-600 font-semibold hover:underline">Regístrate</button>
          </p>
        </form>
      </div>
    </div>
  );
}
