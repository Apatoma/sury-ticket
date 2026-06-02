import { useState, useRef } from 'react';
import { getProducts, addProduct, updateProduct, deleteProduct } from '../lib/storage';
import { formatPrice } from '../lib/format';
import { Plus, Star, Trash2, ShoppingBag, Camera, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '../types';

export function ProductsPage() {
  const [products, setProducts] = useState(getProducts);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const refresh = () => setProducts(getProducts());

  const handleDelete = (id: string) => {
    if (!confirm('¿Eliminar este producto?')) return;
    deleteProduct(id);
    refresh();
    toast.success('Producto eliminado');
  };

  return (
    <div className="p-4 pb-28">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">Mis Productos</h2>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-xl text-sm transition shadow">
          <Plus className="w-4 h-4" /> Añadir
        </button>
      </div>
      {products.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No hay productos</p>
          <p className="text-gray-400 text-sm mt-1">Pulsa "Añadir" para crear el primero</p>
        </div>
      ) : (
        <div className="space-y-2">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 flex items-center gap-3">
              {product.photoUrl ? (
                <img src={product.photoUrl} alt={product.name} className="w-14 h-14 rounded-lg object-cover" />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center"><ShoppingBag className="w-6 h-6 text-gray-300" /></div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <p className="font-medium truncate">{product.name}</p>
                  {product.isFavorite && <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400 shrink-0" />}
                </div>
                <p className="text-green-600 font-semibold text-sm">{formatPrice(product.pricePerUnit)}/{product.unit === 'ud' ? 'ud' : product.unit}</p>
                {product.category && <p className="text-xs text-gray-400">{product.category}</p>}
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => { setEditing(product); setShowForm(true); }} className="p-2 text-gray-400 hover:text-green-600 transition"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-400 hover:text-red-600 transition"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      {showForm && <ProductForm product={editing} onClose={() => setShowForm(false)} onSave={refresh} />}
    </div>
  );
}

function ProductForm({ product, onClose, onSave }: { product: Product | null; onClose: () => void; onSave: () => void }) {
  const [name, setName] = useState(product?.name || '');
  const [price, setPrice] = useState(product?.pricePerUnit?.toString() || '');
  const [unit, setUnit] = useState<'ud' | 'kg' | 'litro'>(product?.unit || 'ud');
  const [category, setCategory] = useState(product?.category || '');
  const [isFavorite, setIsFavorite] = useState(product?.isFavorite || false);
  const [photoUrl, setPhotoUrl] = useState(product?.photoUrl || '');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim() || !price) { toast.error('Nombre y precio son obligatorios'); return; }
    setSaving(true);
    const data: Product = {
      id: product?.id || crypto.randomUUID(),
      name: name.trim(),
      pricePerUnit: parseFloat(price),
      unit,
      photoUrl: photoUrl || null,
      category: category.trim(),
      isFavorite,
      createdAt: product?.createdAt || Date.now(),
    };
    if (product) {
      updateProduct(product.id, data);
      toast.success('Producto actualizado');
    } else {
      addProduct(data);
      toast.success('Producto creado');
    }
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="bg-white w-full sm:w-96 sm:rounded-2xl rounded-t-2xl p-5 shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-bold text-lg mb-4">{product ? 'Editar producto' : 'Nuevo producto'}</h3>
        <div className="flex justify-center mb-4">
          <button onClick={() => fileRef.current?.click()} className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-green-500 hover:text-green-500 transition overflow-hidden">
            {photoUrl ? <img src={photoUrl} alt="" className="w-full h-full object-cover rounded-lg" /> : <><Camera className="w-6 h-6" /><span className="text-xs">Foto</span></>}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-700">Nombre *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Tomates" className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700">Precio *</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" step="0.01" min="0" className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Unidad</label>
              <select value={unit} onChange={(e) => setUnit(e.target.value as 'ud' | 'kg' | 'litro')} className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white">
                <option value="ud">Unidad (ud)</option>
                <option value="kg">Kilo (kg)</option>
                <option value="litro">Litro (L)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Categoría</label>
            <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Ej: Frutas" className="w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isFavorite} onChange={(e) => setIsFavorite(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500" />
            <span className="text-sm font-medium text-gray-700 flex items-center gap-1"><Star className="w-3.5 h-3.5" /> Favorito (aparece arriba)</span>
          </label>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className="flex-1 py-3 border border-gray-200 hover:bg-gray-50 rounded-xl font-medium transition">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition disabled:opacity-50 shadow-md">
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}
