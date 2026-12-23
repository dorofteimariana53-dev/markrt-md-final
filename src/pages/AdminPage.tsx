import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ClipboardList, Plus, Pencil, Trash2, X, ImagePlus, Loader2,
  Wallet, Upload, KeyRound, TrendingUp, Save, FileDown,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { CATEGORIES, fmtMDL, fmtEUR, EUR_MDL_RATE } from '@/lib/constants';
import type { ProductData } from '@/components/ProductCard';

interface OrderItem {
  id: string;
  product_name: string;
  unit_price_mdl: number;
  quantity: number;
  supplier_cost_usd: number;
}

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  district: string | null;
  address: string;
  payment_method: string;
  status: string;
  total_mdl: number;
  supplier_link: string;
  tracking_code: string;
  created_at: string;
  order_items: OrderItem[];
}

const STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  new: { label: 'Nouă', cls: 'bg-blue-50 text-blue-700' },
  confirmed: { label: 'Confirmată', cls: 'bg-amber-50 text-amber-700' },
  shipped: { label: 'Expedită', cls: 'bg-purple-50 text-purple-700' },
  delivered: { label: 'Livrată', cls: 'bg-emerald-50 text-emerald-700' },
  cancelled: { label: 'Anulată', cls: 'bg-red-50 text-red-700' },
};

const PAYMENT_LABELS: Record<string, string> = {
  paynet_card: 'card bancar (Paynet)',
  paynet_wallet: 'portofel Paynet',
  bank_transfer: 'transfer bancar',
  card: 'card',
  cash: 'la livrare',
};

const emptyForm = {
  name: '',
  description: '',
  price_mdl: '',
  category: '',
  subcategory: '',
  stock: '10',
  supplier_url: '',
  supplier_cost_usd: '',
};

const USD_MDL = 17.5;

const CSV_TEMPLATE_HEADERS = [
  'titlu', 'descriere', 'pret_furnizor_usd', 'curs_valutar', 'adaos_procent',
  'categorie', 'stoc', 'url_imagine', 'url_furnizor',
];

interface CsvRow {
  titlu: string;
  descriere: string;
  pret_furnizor_usd: number;
  curs_valutar: number;
  adaos_procent: number;
  categorie: string;
  stoc: number;
  url_imagine: string;
  url_furnizor: string;
  pret_final_mdl: number;
  valid: boolean;
  eroare: string;
}

function parseCsv(text: string): CsvRow[] {
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim());
  if (lines.length < 2) return [];
  const sep = lines[0].includes(';') ? ';' : ',';
  const headers = lines[0].split(sep).map((h) => h.trim().toLowerCase());
  const idx = (name: string) => headers.indexOf(name);

  return lines.slice(1).map((line) => {
    const cells = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    const get = (name: string) => (idx(name) >= 0 ? cells[idx(name)] ?? '' : '');

    const usd = Number(get('pret_furnizor_usd').replace(',', '.'));
    const curs = Number(get('curs_valutar').replace(',', '.')) || USD_MDL;
    const adaos = Number(get('adaos_procent').replace(',', '.'));
    const stoc = parseInt(get('stoc'), 10) || 0;

    let eroare = '';
    if (!get('titlu')) eroare = 'Lipsește titlul';
    else if (!Number.isFinite(usd) || usd <= 0) eroare = 'Preț furnizor invalid';

    const pret_final_mdl = Number.isFinite(usd) && usd > 0
      ? Math.round(usd * curs * (1 + (Number.isFinite(adaos) ? adaos : 0) / 100))
      : 0;

    return {
      titlu: get('titlu'),
      descriere: get('descriere'),
      pret_furnizor_usd: Number.isFinite(usd) ? usd : 0,
      curs_valutar: curs,
      adaos_procent: Number.isFinite(adaos) ? adaos : 0,
      categorie: get('categorie'),
      stoc,
      url_imagine: get('url_imagine'),
      url_furnizor: get('url_furnizor'),
      pret_final_mdl,
      valid: !eroare,
      eroare,
    };
  });
}

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'products' | 'orders' | 'wallet' | 'import'>('products');
  const [products, setProducts] = useState<ProductData[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState<{ url: string; path: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Wallet / Paynet
  const [paynetMerchant, setPaynetMerchant] = useState('');
  const [paynetSecret, setPaynetSecret] = useState('');
  const [settingsSaved, setSettingsSaved] = useState(false);

  // CSV import
  const [csvRows, setCsvRows] = useState<CsvRow[]>([]);
  const [csvFileName, setCsvFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [importDone, setImportDone] = useState<number | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/logare', { state: { from: '/admin' } });
      return;
    }
    supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data?.is_admin) navigate('/');
      });
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    setLoading(true);

    supabase
      .from('products')
      .select('*, product_images(url, position)')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!alive) return;
        setProducts((data as ProductData[]) ?? []);
        setLoading(false);
      });

    supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!alive) return;
        setOrders((data as Order[]) ?? []);
      });

    supabase
      .from('site_settings')
      .select('key, value')
      .in('key', ['paynet_merchant_code', 'paynet_secret_key'])
      .then(({ data }) => {
        if (!alive || !data) return;
        for (const row of data) {
          if (row.key === 'paynet_merchant_code') setPaynetMerchant(row.value);
          if (row.key === 'paynet_secret_key') setPaynetSecret(row.value);
        }
      });

    return () => {
      alive = false;
    };
  }, [user]);

  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + Number(o.total_mdl), 0);
  const supplierCostUsd = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce(
      (s, o) => s + (o.order_items ?? []).reduce((x, i) => x + Number(i.supplier_cost_usd) * i.quantity, 0),
      0,
    );
  const supplierCostMdl = supplierCostUsd * USD_MDL;
  const profit = revenue - supplierCostMdl;

  const openNew = () => {
    setForm(emptyForm);
    setImages([]);
    setEditId(null);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (p: ProductData) => {
    setForm({
      name: p.name,
      description: p.description,
      price_mdl: String(p.price_mdl),
      category: p.category,
      subcategory: p.subcategory,
      stock: String(p.stock),
      supplier_url: (p as { supplier_url?: string }).supplier_url ?? '',
      supplier_cost_usd: String((p as { supplier_cost_usd?: number | null }).supplier_cost_usd ?? ''),
    });
    setImages((p.product_images ?? []).map((i) => ({ url: i.url, path: '' })));
    setEditId(p.id);
    setFormError('');
    setShowForm(true);
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || !user) return;
    setUploading(true);
    for (const file of Array.from(files).slice(0, 8 - images.length)) {
      const ext = file.name.split('.').pop() ?? 'jpg';
      const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('product-photos')
        .upload(path, file, { contentType: file.type });
      if (upErr) continue;
      const { data } = supabase.storage.from('product-photos').getPublicUrl(path);
      setImages((prev) => [...prev, { url: data.publicUrl, path }]);
    }
    setUploading(false);
  };

  const refreshProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*, product_images(url, position)')
      .order('created_at', { ascending: false });
    if (data) setProducts(data as ProductData[]);
  };

  const handleSave = async () => {
    setFormError('');
    if (!form.name.trim() || !form.price_mdl || !form.category) {
      setFormError('Completează numele, prețul și categoria.');
      return;
    }
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price_mdl: Number(form.price_mdl),
      price_eur: Number(form.price_mdl) / EUR_MDL_RATE,
      category: form.category,
      subcategory: form.subcategory,
      stock: Number(form.stock) || 0,
      supplier_url: form.supplier_url.trim(),
      supplier_cost_usd: form.supplier_cost_usd ? Number(form.supplier_cost_usd) : null,
    };

    let productId = editId;
    if (editId) {
      const { error } = await supabase.from('products').update(payload).eq('id', editId);
      if (error) {
        setFormError('Nu am putut salva produsul.');
        setSaving(false);
        return;
      }
    } else {
      const { data, error } = await supabase
        .from('products')
        .insert(payload)
        .select('id')
        .maybeSingle();
      if (error || !data) {
        setFormError('Nu am putut crea produsul. Verifică dacă contul tău are drepturi de administrator.');
        setSaving(false);
        return;
      }
      productId = (data as { id: string }).id;
    }

    if (productId) {
      await supabase.from('product_images').delete().eq('product_id', productId);
      if (images.length > 0) {
        await supabase.from('product_images').insert(
          images.map((img, i) => ({ product_id: productId!, url: img.url, position: i })),
        );
      }
    }

    await refreshProducts();
    setSaving(false);
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Sigur vrei să ștergi acest produs?')) return;
    await supabase.from('products').delete().eq('id', id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleActive = async (p: ProductData) => {
    await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id);
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, is_active: !p.is_active } : x)),
    );
  };

  const handleStatus = async (orderId: string, status: string) => {
    await supabase.from('orders').update({ status }).eq('id', orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const handleOrderField = async (orderId: string, field: 'supplier_link' | 'tracking_code', value: string) => {
    await supabase.from('orders').update({ [field]: value }).eq('id', orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, [field]: value } : o)));
  };

  const savePaynetSettings = async () => {
    for (const [key, value] of [
      ['paynet_merchant_code', paynetMerchant],
      ['paynet_secret_key', paynetSecret],
    ] as const) {
      if (!value.trim()) continue;
      await supabase.from('site_settings').upsert({ key, value: value.trim() });
    }
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const downloadTemplate = () => {
    const sample = [
      CSV_TEMPLATE_HEADERS.join(','),
      'Rochie satin roșie, Rochie elegantă din satin, marime M, 12.5, 17.5, 45, Haine & Încălțăminte, 20, https://example.com/rochie.jpg, https://www.aliexpress.com/item/123',
      'Căști TWS Bluetooth, Căști wireless cu cutie de încărcare, 8.9, 17.5, 60, Electronice, 50, https://example.com/casti.jpg, https://www.aliexpress.com/item/456',
    ].join('\n');
    const blob = new Blob(['\ufeff' + sample], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sablon_import_produse.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvFile = (file: File | null) => {
    if (!file) return;
    setCsvFileName(file.name);
    setImportDone(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = (e.target?.result as string) ?? '';
      setCsvRows(parseCsv(text));
    };
    reader.readAsText(file, 'utf-8');
  };

  const importCsv = async () => {
    const valid = csvRows.filter((r) => r.valid);
    if (valid.length === 0) return;
    setImporting(true);

    const toInsert = valid.map((r) => ({
      name: r.titlu,
      description: r.descriere,
      price_mdl: r.pret_final_mdl,
      price_eur: r.pret_final_mdl / EUR_MDL_RATE,
      category: r.categorie || 'Electronice',
      stock: r.stoc,
      supplier_cost_usd: r.pret_furnizor_usd,
      supplier_url: r.url_furnizor,
    }));

    const { error } = await supabase.from('products').insert(toInsert);
    if (!error) {
      setImportDone(valid.length);
      setCsvRows([]);
      setCsvFileName('');
      await refreshProducts();
    }
    setImporting(false);
  };

  if (authLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-24 text-center text-gray-500">Se încarcă...</div>;
  }

  const newOrders = orders.filter((o) => o.status === 'new').length;
  const validRows = csvRows.filter((r) => r.valid).length;

  const tabBtn = (id: typeof tab, label: string, icon: React.ReactNode, badge?: number) => (
    <button
      onClick={() => setTab(id)}
      className={`flex items-center gap-2 px-5 py-3 font-medium border-b-2 transition ${
        tab === id ? 'border-brand-600 text-brand-600' : 'border-transparent text-gray-500 hover:text-gray-800'
      }`}
    >
      {icon} {label}
      {typeof badge === 'number' && badge > 0 && (
        <span className="bg-brand-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 flex-wrap">
        <span className="w-11 h-11 rounded-xl bg-brand-600 text-white flex items-center justify-center">
          <LayoutDashboard size={22} />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-ink-900">Panou administrator</h1>
          <p className="text-gray-500 text-sm">Gestionare magazin Market.MD</p>
        </div>
        {tab === 'products' && (
          <button
            onClick={openNew}
            className="ml-auto flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5 py-2.5 rounded-xl transition"
          >
            <Plus size={18} /> Produs nou
          </button>
        )}
      </div>

      <div className="mt-6 flex gap-1 border-b overflow-x-auto">
        {tabBtn('products', 'Produse', <Package size={18} />, products.length)}
        {tabBtn('orders', 'Comenzi', <ClipboardList size={18} />, newOrders)}
        {tabBtn('wallet', 'Portofel', <Wallet size={18} />)}
        {tabBtn('import', 'Importă produse', <Upload size={18} />)}
      </div>

      {loading ? (
        <p className="mt-10 text-center text-gray-500">Se încarcă datele...</p>
      ) : tab === 'products' ? (
        <div className="mt-6 bg-white border border-gray-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="text-left text-gray-500 border-b bg-gray-50">
                <th className="px-4 py-3 font-medium">Produs</th>
                <th className="px-4 py-3 font-medium">Categorie</th>
                <th className="px-4 py-3 font-medium">Preț</th>
                <th className="px-4 py-3 font-medium">Cost furnizor</th>
                <th className="px-4 py-3 font-medium">Stoc</th>
                <th className="px-4 py-3 font-medium">Vizibil</th>
                <th className="px-4 py-3 font-medium">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                        {p.product_images && p.product_images.length > 0 ? (
                          <img src={p.product_images[0].url} alt="" className="w-full h-full object-cover" />
                        ) : null}
                      </div>
                      <div>
                        <span className="font-medium text-ink-900">{p.name}</span>
                        {(p as { supplier_url?: string }).supplier_url && (
                          <a
                            href={(p as { supplier_url?: string }).supplier_url}
                            target="_blank"
                            rel="noreferrer"
                            className="block text-xs text-brand-600 hover:underline"
                          >
                            link furnizor ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {p.category}
                    {p.subcategory && <span className="text-gray-400"> • {p.subcategory}</span>}
                  </td>
                  <td className="px-4 py-3 font-semibold text-brand-600">{fmtMDL(Number(p.price_mdl))}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {(p as { supplier_cost_usd?: number | null }).supplier_cost_usd
                      ? `$${Number((p as { supplier_cost_usd?: number }).supplier_cost_usd).toFixed(2)}`
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={p.stock === 0 ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(p)}
                      className={`relative w-10 h-5 rounded-full transition ${
                        p.is_active ? 'bg-brand-600' : 'bg-gray-300'
                      }`}
                      aria-label="Comută vizibilitatea"
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition ${
                          p.is_active ? 'left-[22px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg"
                        aria-label="Editează"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        aria-label="Șterge"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                    Nicio înregistrare. Adaugă primul produs.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : tab === 'orders' ? (
        <div className="mt-6 space-y-4">
          {orders.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl py-16 text-center text-gray-500">
              Nicio comandă plasată încă.
            </div>
          )}
          {orders.map((o) => {
            const st = STATUS_LABELS[o.status] ?? STATUS_LABELS.new;
            return (
              <div key={o.id} className="bg-white border border-gray-200 rounded-2xl p-6">
                <div className="flex flex-wrap items-start gap-4 justify-between">
                  <div>
                    <p className="font-bold text-ink-900">
                      #{o.id.slice(0, 8).toUpperCase()} — {o.customer_name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {o.customer_phone} • {o.city}
                      {o.district ? `, ${o.district}` : ''} • {o.address}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(o.created_at).toLocaleString('ro-MD')} • Plată:{' '}
                      {PAYMENT_LABELS[o.payment_method] ?? o.payment_method}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${st.cls}`}>
                      {st.label}
                    </span>
                    <span className="text-lg font-extrabold text-brand-600">
                      {fmtMDL(Number(o.total_mdl))}
                    </span>
                    <select
                      value={o.status}
                      onChange={(e) => handleStatus(o.id, e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s].label}
                        </option>
                      ))}
                    </select>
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
                </div>

                <div className="mt-4 pt-4 border-t grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Link furnizor (de unde se comandă produsul)
                    </label>
                    <input
                      defaultValue={o.supplier_link}
                      onBlur={(e) => handleOrderField(o.id, 'supplier_link', e.target.value)}
                      placeholder="https://www.aliexpress.com/item/..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Cod urmărire colet (vizibil pentru client)
                    </label>
                    <input
                      defaultValue={o.tracking_code}
                      onBlur={(e) => handleOrderField(o.id, 'tracking_code', e.target.value)}
                      placeholder="ex: LP0012345678"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : tab === 'wallet' ? (
        <div className="mt-6 space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <p className="text-sm text-gray-500">Încasări totale</p>
              <p className="mt-1 text-2xl font-extrabold text-ink-900">{fmtMDL(revenue)}</p>
              <p className="text-xs text-gray-400 mt-1">{fmtEUR(revenue / EUR_MDL_RATE)} • {orders.filter((o) => o.status !== 'cancelled').length} comenzi</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <p className="text-sm text-gray-500">Cost produse la furnizor</p>
              <p className="mt-1 text-2xl font-extrabold text-ink-900">{fmtMDL(supplierCostMdl)}</p>
              <p className="text-xs text-gray-400 mt-1">${supplierCostUsd.toFixed(2)} la furnizori</p>
            </div>
            <div className="bg-brand-600 border border-brand-700 rounded-2xl p-6 text-white">
              <p className="flex items-center gap-1.5 text-sm text-brand-100">
                <TrendingUp size={16} /> Profit net estimat
              </p>
              <p className="mt-1 text-2xl font-extrabold">{fmtMDL(profit)}</p>
              <p className="text-xs text-brand-200 mt-1">
                Încasări − cost furnizor (curs {USD_MDL} MDL/USD)
              </p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <h3 className="flex items-center gap-2 font-bold text-ink-900">
              <KeyRound size={18} /> Chei API Paynet Business
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Introduceți aici datele din contul Paynet Business pentru integrarea plăților.
              Sunt stocate securizat și vizibile doar pentru administrator.
            </p>
            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Merchant code</label>
                <input
                  value={paynetMerchant}
                  onChange={(e) => setPaynetMerchant(e.target.value)}
                  placeholder="ex: MK-0000-0000"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Secret key</label>
                <input
                  type="password"
                  value={paynetSecret}
                  onChange={(e) => setPaynetSecret(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none font-mono text-sm"
                />
              </div>
            </div>
            <button
              onClick={savePaynetSettings}
              className="mt-4 flex items-center gap-2 bg-ink-900 hover:bg-brand-600 text-white font-semibold px-5 py-2.5 rounded-xl transition"
            >
              <Save size={16} /> Salvează cheile
            </button>
            {settingsSaved && (
              <p className="mt-2 text-sm text-emerald-600 font-medium">Cheile au fost salvate.</p>
            )}
          </div>

          <div className="bg-ink-950 text-gray-400 rounded-2xl p-6 text-sm">
            <p className="font-semibold text-white">Integrare dropshipping</p>
            <p className="mt-1">
              Fiecare produs are un „link furnizor" și un „cost furnizor în USD". La importarea din
              CSV sau la editarea produsului, completează aceste câmpuri — profitul din portofel se
              calculează automat. Câmpurile „link furnizor" și „cod urmărire colet" la fiecare
              comandă te ajută să comanzi rapid de la Temu, Shein, AliExpress sau CJ Dropshipping.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-bold text-ink-900">
                  <Upload size={18} /> Importă produse din CSV / Excel
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Foarte potrivit pentru Cataloage CJ Dropshipping, Temu, Shein, AliExpress sau Amazon.
                </p>
              </div>
              <button
                onClick={downloadTemplate}
                className="flex items-center gap-2 border border-gray-300 hover:border-brand-500 hover:text-brand-600 font-semibold px-4 py-2.5 rounded-xl transition text-sm"
              >
                <FileDown size={16} /> Descarcă șablon CSV
              </button>
            </div>

            <label className="mt-4 flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl py-10 cursor-pointer hover:border-brand-500 hover:bg-brand-50/40 transition text-gray-500">
              <Upload size={28} />
              <span className="text-sm font-medium">
                {csvFileName ? csvFileName : 'Apasă pentru a alege fișierul CSV'}
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                hidden
                onChange={(e) => handleCsvFile(e.target.files?.[0] ?? null)}
              />
            </label>

            <p className="mt-3 text-xs text-gray-400">
              Coloane șablon: <span className="font-mono">{CSV_TEMPLATE_HEADERS.join(', ')}</span>.
              Prețul final în MDL = preț furnizor USD × curs × (1 + adaos%).
            </p>
          </div>

          {csvRows.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-bold text-ink-900">
                  Previzualizare import — {validRows} produse valide din {csvRows.length}
                </h3>
                <button
                  onClick={importCsv}
                  disabled={importing || validRows === 0}
                  className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-xl transition"
                >
                  {importing ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  {importing ? 'Se importă...' : `Importă în magazin (${validRows})`}
                </button>
              </div>

              {importDone !== null && (
                <div className="mt-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg px-4 py-3">
                  {importDone} produse au fost adăugate cu succes în magazin.
                </div>
              )}

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm min-w-[760px]">
                  <thead>
                    <tr className="text-left text-gray-500 border-b bg-gray-50">
                      <th className="px-3 py-2 font-medium">Titlu</th>
                      <th className="px-3 py-2 font-medium">Categorie</th>
                      <th className="px-3 py-2 font-medium">Cost USD</th>
                      <th className="px-3 py-2 font-medium">Adaos</th>
                      <th className="px-3 py-2 font-medium">Preț final MDL</th>
                      <th className="px-3 py-2 font-medium">Stoc</th>
                      <th className="px-3 py-2 font-medium">Furnizor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {csvRows.map((r, i) => (
                      <tr key={i} className={r.valid ? '' : 'bg-red-50'}>
                        <td className="px-3 py-2 font-medium text-ink-900">{r.titlu || '—'}</td>
                        <td className="px-3 py-2 text-gray-600">{r.categorie || '—'}</td>
                        <td className="px-3 py-2 text-gray-600">${r.pret_furnizor_usd.toFixed(2)}</td>
                        <td className="px-3 py-2 text-gray-600">{r.adaos_procent}%</td>
                        <td className="px-3 py-2 font-semibold text-brand-600">
                          {r.valid ? fmtMDL(r.pret_final_mdl) : '—'}
                        </td>
                        <td className="px-3 py-2 text-gray-600">{r.stoc}</td>
                        <td className="px-3 py-2 text-gray-600">
                          {r.url_furnizor ? (
                            <a href={r.url_furnizor} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">
                              link ↗
                            </a>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {csvRows.some((r) => !r.valid) && (
                <p className="mt-3 text-sm text-red-600">
                  {csvRows.filter((r) => !r.valid).length} rânduri vor fi ignorate (lipsă titlu sau preț invalid).
                </p>
              )}
              <p className="mt-2 text-xs text-gray-400">
                Poți ajusta prețul final înainte de import — editează coloana „adaos_procent" în fișier
                sau modifică prețul ulterior din tabul Produse.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Formular produs */}
      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4">
          <div className="max-w-2xl mx-auto my-8 bg-white rounded-2xl p-6 md:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-ink-900">
                {editId ? 'Editează produsul' : 'Produs nou'}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-700">
                <X size={22} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {formError && (
                <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3">{formError}</div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nume produs *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descriere</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preț MDL *</label>
                  <input
                    type="number"
                    value={form.price_mdl}
                    onChange={(e) => setForm({ ...form, price_mdl: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    ≈ €{form.price_mdl ? (Number(form.price_mdl) / EUR_MDL_RATE).toFixed(0) : '0'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stoc</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cost furnizor (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.supplier_cost_usd}
                    onChange={(e) => setForm({ ...form, supplier_cost_usd: e.target.value })}
                    placeholder="ex: 12.50"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Link furnizor (Temu / Shein / AliExpress)
                  </label>
                  <input
                    value={form.supplier_url}
                    onChange={(e) => setForm({ ...form, supplier_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categorie *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value, subcategory: '' })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="">Alege categoria</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subcategorie</label>
                  <select
                    value={form.subcategory}
                    onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-brand-500 outline-none"
                  >
                    <option value="">Fără subcategorie</option>
                    {(CATEGORIES.find((c) => c.name === form.category)?.subcategories ?? []).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Poze (maxim 8)</label>
                <div className="grid grid-cols-4 gap-3">
                  {images.map((img, i) => (
                    <div key={i} className="relative aspect-square rounded-lg overflow-hidden border">
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, x) => x !== i))}
                        className="absolute top-1 right-1 bg-white/90 rounded-full p-1 text-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  {images.length < 8 && (
                    <label className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer hover:border-brand-500 hover:bg-brand-50/50 transition text-gray-500">
                      {uploading ? (
                        <Loader2 size={20} className="animate-spin" />
                      ) : (
                        <ImagePlus size={20} />
                      )}
                      <span className="text-xs">{uploading ? 'Se încarcă...' : 'Adaugă'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={(e) => handleUpload(e.target.files)}
                      />
                    </label>
                  )}
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={saving || uploading}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
              >
                {saving ? 'Se salvează...' : editId ? 'Salvează' : 'Creează produsul'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
