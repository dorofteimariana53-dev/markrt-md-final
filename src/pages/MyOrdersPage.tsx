import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, PackageSearch } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { fmtMDL } from '@/lib/constants';

interface OrderItem {
  id: string;
  product_name: string;
  unit_price_mdl: number;
  quantity: number;
}

interface Order {
  id: string;
  status: string;
  payment_method: string;
  city: string;
  district: string | null;
  address: string;
  total_mdl: number;
  supplier_link: string;
  tracking_code: string;
  created_at: string;
  order_items: OrderItem[];
}

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  new: { label: 'Nouă', cls: 'bg-blue-50 text-blue-700' },
  confirmed: { label: 'Confirmată', cls: 'bg-amber-50 text-amber-700' },
  shipped: { label: 'Expedită', cls: 'bg-purple-50 text-purple-700' },
  delivered: { label: 'Livrată', cls: 'bg-emerald-50 text-emerald-700' },
  cancelled: { label: 'Anulată', cls: 'bg-red-50 text-red-700' },
};

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/logare', { state: { from: '/comenzile-mele' } });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    setLoading(true);
    supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!alive) return;
        setOrders((data as Order[]) ?? []);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [user]);

  if (authLoading || !user) {
    return <div className="max-w-5xl mx-auto px-4 py-24 text-center text-gray-500">Se încarcă...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900">Comenzile mele</h1>

      {loading ? (
        <div className="mt-8 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="bg-white border rounded-2xl p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/3" />
              <div className="h-4 bg-gray-200 rounded w-1/2 mt-3" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 text-center bg-white border rounded-xl py-20">
          <ShoppingBag size={44} className="mx-auto text-gray-300" />
          <p className="mt-4 font-semibold text-gray-900">Nu ai plasat nicio comandă</p>
          <Link
            to="/produse"
            className="inline-block mt-6 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            Începe cumpărăturile
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((o) => {
            const st = STATUS_LABELS[o.status] ?? STATUS_LABELS.new;
            return (
              <div key={o.id} className="bg-white border rounded-2xl p-6">
                <div className="flex flex-wrap items-center gap-3 justify-between">
                  <div>
                    <p className="font-bold text-gray-900">
                      Comandă #{o.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(o.created_at).toLocaleDateString('ro-MD', {
                        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                      {' • '}
                      {o.city}
                      {o.district ? `, ${o.district}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${st.cls}`}>
                      {st.label}
                    </span>
                    <span className="text-lg font-extrabold text-teal-700">
                      {fmtMDL(Number(o.total_mdl))}
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t space-y-1">
                  {o.order_items?.map((oi) => (
                    <div key={oi.id} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {oi.product_name} <span className="text-gray-400">× {oi.quantity}</span>
                      </span>
                      <span className="font-medium">
                        {fmtMDL(Number(oi.unit_price_mdl) * oi.quantity)}
                      </span>
                    </div>
                  ))}
                  <p className="text-xs text-gray-400 mt-2">
                    Plată: {o.payment_method === 'bank_transfer' ? 'transfer bancar' : o.payment_method === 'paynet_wallet' ? 'portofel Paynet' : 'card bancar (Paynet)'} • Adresa: {o.address}
                  </p>
                  {o.tracking_code && (
                    <div className="mt-3 flex items-center gap-2 bg-teal-50 text-teal-800 text-sm rounded-lg px-4 py-3">
                      <PackageSearch size={18} className="shrink-0" />
                      <span>
                        Cod de urmărire: <span className="font-mono font-bold">{o.tracking_code}</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
