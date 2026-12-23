import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, CreditCard, Landmark, Wallet, CheckCircle2, Truck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/lib/cart';
import { useAuth } from '@/lib/auth';
import { useCurrency } from '@/lib/currency';
import { CITIES, CITY_DISTRICTS, fmtMDL } from '@/lib/constants';

const COUNTRIES = [
  'Moldova',
  'România',
  'Ucraina',
  'Germania',
  'Italia',
  'Franța',
  'Spania',
  'Polonia',
  'Regatul Unit',
  'Cehia',
  'Bulgaria',
  'Altă țară din Europa',
];

type PaymentMethod = 'paynet_card' | 'paynet_wallet' | 'bank_transfer';

const PAYMENT_OPTIONS: { id: PaymentMethod; title: string; sub: string; icon: React.ReactNode }[] = [
  {
    id: 'paynet_card',
    title: 'Card bancar (Paynet)',
    sub: 'Visa / Mastercard — plată securizată',
    icon: <CreditCard size={22} />,
  },
  {
    id: 'paynet_wallet',
    title: 'Portofel Paynet',
    sub: 'MIA / portofel electronic / Apple Pay',
    icon: <Wallet size={22} />,
  },
  {
    id: 'bank_transfer',
    title: 'Transfer bancar',
    sub: ' ordin de plată în MDL sau EUR',
    icon: <Landmark size={22} />,
  },
];

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const { user } = useAuth();
  const { format } = useCurrency();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Moldova');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('paynet_card');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/logare', { state: { from: '/checkout' } });
      return;
    }
    supabase
      .from('profiles')
      .select('full_name, phone')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          if (data.full_name) setName(data.full_name);
          if (data.phone) setPhone(data.phone);
        }
      });
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !phone.trim() || !city || !address.trim()) {
      setError('Completează numele, telefonul, orașul și adresa de livrare.');
      return;
    }
    if (!/^\+?373[0-9 \-]{8,}$/.test(phone.trim())) {
      setError('Numărul de telefon trebuie să înceapă cu +373.');
      return;
    }

    setSaving(true);

    const { data: orderData, error: orderErr } = await supabase
      .from('orders')
      .insert({
        user_id: user!.id,
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        city,
        district: district || null,
        address: address.trim(),
        shipping_country: country,
        postal_code: postalCode.trim() || null,
        payment_method: payment,
        status: 'new',
        total_mdl: total,
      })
      .select('id')
      .maybeSingle();

    if (orderErr || !orderData) {
      setError('Nu am putut salva comanda. Încearcă din nou.');
      setSaving(false);
      return;
    }

    const orderId = (orderData as { id: string }).id;

    const { error: itemsErr } = await supabase.from('order_items').insert(
      items.map((i) => ({
        order_id: orderId,
        product_id: i.id,
        product_name: i.name,
        unit_price_mdl: i.price_mdl,
        quantity: i.quantity,
      })),
    );

    if (itemsErr) {
      setError('Comanda a fost creată, dar produsele nu au putut fi salvate. Contactează suportul.');
      setSaving(false);
      return;
    }

    clear();
    setSaving(false);
    setDone(orderId);
  };

  if (done) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <CheckCircle2 size={56} className="mx-auto text-emerald-600" />
        <h1 className="mt-4 text-3xl font-bold text-ink-900">Comanda a fost plasată!</h1>
        <p className="text-gray-500 mt-2">
          Numărul comenzii: <span className="font-mono font-semibold text-ink-900">{done.slice(0, 8).toUpperCase()}</span>
        </p>
        <p className="text-gray-500 mt-1">
          Termen de livrare: 5–15 zile lucrătoare. Codul de urmărire a coletului va apărea în
          „Comenzile mele" imediat după expediere.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/comenzile-mele"
            className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            Vezi comenzile mele
          </Link>
          <Link
            to="/produse"
            className="border border-gray-300 hover:border-brand-500 hover:text-brand-600 font-semibold px-6 py-3 rounded-xl transition"
          >
            Continuă cumpărăturile
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-gray-300" />
        <h1 className="mt-4 text-2xl font-bold text-ink-900">Coșul este gol</h1>
        <Link
          to="/produse"
          className="inline-block mt-6 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-xl transition"
        >
          Vezi produsele
        </Link>
      </div>
    );
  }

  const inputCls =
    'w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none';

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-ink-900">Finalizare comandă</h1>

      <form onSubmit={handleSubmit} className="mt-8 grid lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
          {error && <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>}

          <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-ink-900">Date de contact</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nume complet *</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ion Popescu"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefon (+373) *</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+373 60 000 000"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-bold text-ink-900">Adresa de livrare</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Țara de expediere *</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={inputCls}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cod poștal</label>
                <input
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="MD-2001 / 400001..."
                  className={inputCls}
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Oraș *</label>
                {country === 'Moldova' ? (
                  <select
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setDistrict('');
                    }}
                    className={inputCls}
                  >
                    <option value="">Alege orașul</option>
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Orașul de destinație"
                    className={inputCls}
                  />
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {country === 'Moldova' ? 'Raion / Sector' : 'Regiune / Județ'}
                </label>
                {country === 'Moldova' ? (
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    disabled={!city}
                    className={`${inputCls} disabled:bg-gray-50`}
                  >
                    <option value="">Fără raion</option>
                    {(city ? CITY_DISTRICTS[city] ?? [] : []).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="ex: Județul Iași"
                    className={inputCls}
                  />
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Adresa completă (stradă, nr., apartament) *
              </label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="str. Ștefan cel Mare 1, ap. 10"
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2 bg-teal-50 text-teal-800 text-sm rounded-lg px-4 py-3">
              <Truck size={18} className="shrink-0" />
              Termen estimat de livrare: 5–15 zile lucrătoare, cu cod de urmărire a coletului.
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <h2 className="font-bold text-ink-900">Metoda de plată</h2>
            <div className="mt-4 space-y-3">
              {PAYMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPayment(opt.id)}
                  className={`w-full flex items-center gap-3 border-2 rounded-xl p-4 text-left transition ${
                    payment === opt.id ? 'border-brand-600 bg-brand-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className={payment === opt.id ? 'text-brand-600' : 'text-gray-400'}>
                    {opt.icon}
                  </span>
                  <div>
                    <p className="font-semibold text-ink-900">{opt.title}</p>
                    <p className="text-sm text-gray-500">{opt.sub}</p>
                  </div>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-400">
              Plățile prin Paynet acceptă card Visa/Mastercard, portofelul electronic MIA și Apple Pay.
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 lg:sticky lg:top-20">
          <h2 className="font-bold text-ink-900">Rezumatul comenzii</h2>
          <div className="mt-4 space-y-3 max-h-64 overflow-y-auto">
            {items.map((i) => (
              <div key={i.id} className="flex justify-between gap-3 text-sm">
                <span className="text-gray-700 truncate">
                  {i.name} <span className="text-gray-400">× {i.quantity}</span>
                </span>
                <span className="font-medium text-ink-900 shrink-0">
                  {format(i.price_mdl * i.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t flex justify-between">
            <span className="font-semibold text-ink-900">Total</span>
            <span className="text-xl font-extrabold text-brand-600">{fmtMDL(total)}</span>
          </div>
          <p className="text-xs text-gray-400 text-right">{format(total)}</p>
          <button
            type="submit"
            disabled={saving}
            className="mt-5 w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
          >
            {saving ? 'Se salvează...' : 'Plasează comanda'}
          </button>
          <p className="mt-3 text-xs text-gray-400 text-center">
            Prin plasarea comenzii confirmi datele de livrare și termenii magazinului.
          </p>
        </div>
      </form>
    </div>
  );
}
