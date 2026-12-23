import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { fmtMDL } from '@/lib/constants';

export default function CartPage() {
  const { items, total, updateQty, remove, clear } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-gray-300" />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Coșul tău este gol</h1>
        <p className="text-gray-500 mt-2">Adaugă produse din catalog ca să le comanzi.</p>
        <Link
          to="/produse"
          className="inline-block mt-6 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3 rounded-xl transition"
        >
          Vezi produsele
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900">Coșul de cumpărături</h1>
      <p className="text-gray-500 mt-1">{items.length} produse în coș</p>

      <div className="mt-8 bg-white border rounded-2xl divide-y">
        {items.map((item) => (
          <div key={item.id} className="p-4 md:p-6 flex items-center gap-4">
            <Link to={`/produs/${item.id}`} className="shrink-0">
              <div className="w-20 h-20 rounded-lg bg-gray-100 overflow-hidden">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <ShoppingBag size={24} />
                  </div>
                )}
              </div>
            </Link>

            <div className="flex-1 min-w-0">
              <Link to={`/produs/${item.id}`}>
                <h3 className="font-semibold text-gray-900 truncate hover:text-teal-700">
                  {item.name}
                </h3>
              </Link>
              <p className="text-sm text-gray-500 mt-0.5">{fmtMDL(item.price_mdl)} / buc.</p>
              <button
                onClick={() => remove(item.id)}
                className="mt-1.5 flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
              >
                <Trash2 size={14} /> Șterge
              </button>
            </div>

            <div className="flex items-center border rounded-lg overflow-hidden shrink-0">
              <button
                onClick={() => updateQty(item.id, item.quantity - 1)}
                className="p-2 hover:bg-gray-50"
                aria-label="Scade cantitatea"
              >
                <Minus size={14} />
              </button>
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => updateQty(item.id, Math.max(1, Number(e.target.value) || 1))}
                className="w-12 text-center font-semibold border-x py-1.5 outline-none"
              />
              <button
                onClick={() => updateQty(item.id, item.quantity + 1)}
                className="p-2 hover:bg-gray-50"
                aria-label="Crește cantitatea"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="w-28 text-right font-bold text-gray-900 shrink-0">
              {fmtMDL(item.price_mdl * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center gap-4">
        <button
          onClick={clear}
          className="text-sm text-red-600 border border-red-200 hover:bg-red-50 rounded-lg px-4 py-2.5 transition"
        >
          Golește coșul
        </button>
        <div className="md:ml-auto text-right">
          <p className="text-sm text-gray-500">Total</p>
          <p className="text-3xl font-extrabold text-gray-900">{fmtMDL(total)}</p>
        </div>
        <button
          onClick={() => navigate('/checkout')}
          className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-8 py-3.5 rounded-xl transition flex items-center justify-center gap-2"
        >
          Finalizează comanda <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
