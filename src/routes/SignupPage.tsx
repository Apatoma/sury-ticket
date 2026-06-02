import { useState } from 'react';
import { Mail, Lock, User } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  navigate: (to: string) => void;
}

export function SignupPage({ navigate }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const users = JSON.parse(localStorage.getItem('suryticket_users') || '[]');
    if (users.find((u: { email: string }) => u.email === email)) {
      setLoading(false);
      toast.error('Este email ya está registrado');
      return;
    }
    const user = { email, password, name, id: crypto.randomUUID() };
    users.push(user);
    localStorage.setItem('suryticket_users', JSON.stringify(users));
    localStorage.setItem('suryticket_current_user', JSON.stringify(user));
    setLoading(false);
    toast.success('Cuenta creada!');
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
          <p className="text-gray-600 text-sm mt-1">Crea tu cuenta gratis</p>
        </div>
        <form onSubmit={handleSignup} className="bg-white rounded-2xl shadow-xl p-6 space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" placeholder="Tu nombre" value={name} onChange={(e) => setName(e.target.value)} className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition" />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition" />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="password" placeholder="Contraseña (mín. 6)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition disabled:opacity-50 shadow-md">
            {loading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
          <p className="text-center text-sm text-gray-500">
            ¿Ya tienes cuenta?{' '}
            <button onClick={() => navigate('/login')} className="text-green-600 font-semibold hover:underline">Entrar</button>
          </p>
        </form>
      </div>
    </div>
  );
}
