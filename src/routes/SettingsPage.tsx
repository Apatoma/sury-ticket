import { useState } from 'react';
import { getProfile, saveProfile } from '../lib/storage';
import { Save, MapPin, Phone, Store, Camera } from 'lucide-react';
import { toast } from 'sonner';
import type { BusinessProfile } from '../types';

export function SettingsPage() {
  const [profile, setProfile] = useState(getProfile);

  const handleSave = () => {
    saveProfile(profile);
    toast.success('Datos guardados');
  };

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProfile((p) => ({ ...p, logoUrl: reader.result as string }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-4 pb-28">
      <h2 className="text-lg font-bold mb-4">Datos del Negocio</h2>
      <p className="text-sm text-gray-500 mb-6">Esta información aparecerá en tus tickets.</p>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
        <div className="flex justify-center">
          <label className="cursor-pointer">
            <input type="file" accept="image/*" className="hidden" onChange={handleLogo} />
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-green-500 hover:text-green-500 transition overflow-hidden bg-gray-50">
              {profile.logoUrl ? <img src={profile.logoUrl} alt="" className="w-full h-full object-cover" /> : <><Camera className="w-5 h-5" /><span className="text-[10px]">Logo</span></>}
            </div>
          </label>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1"><Store className="w-3.5 h-3.5" /> Nombre del negocio</label>
          <input type="text" value={profile.businessName} onChange={(e) => setProfile((p) => ({ ...p, businessName: e.target.value }))} placeholder="Ej: Frutería Manolo" className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Dirección</label>
          <input type="text" value={profile.address} onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))} placeholder="Ej: Mercado Central, Puesto 12" className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Teléfono</label>
          <input type="tel" value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} placeholder="Ej: 612 345 678" className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
        </div>
        <button onClick={handleSave} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition shadow-md flex items-center justify-center gap-2">
          <Save className="w-4 h-4" /> Guardar
        </button>
      </div>
    </div>
  );
}
