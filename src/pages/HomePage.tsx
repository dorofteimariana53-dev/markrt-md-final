import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, Shirt, Laptop, Smartphone, Sofa, Dumbbell, Baby, Sparkles, Utensils,
  Truck, ShieldCheck, Globe, ArrowRight, Star, Percent, Flame,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/constants';
import { useCurrency } from '@/lib/currency';
import type { ProductData } from '@/components/ProductCard';
import ProductCard, { Stars } from '@/components/ProductCard';

const ICONS: Record<string, React.ComponentType<{ size?: number | string | undefined }>> = {
  shirt: Shirt, laptop: Laptop, smartphone: Smartphone, sofa: Sofa,
  dumbbell: Dumbbell, baby: Baby, sparkles: Sparkles, utensils: Utensils,
};

const HERO_OFFERS = [
  { label: 'Reduceri de sezon', sub: 'Până la -30% la sute de produse', tag: 'până la -30%' },
];

const TESTIMONIALS = [
  { name: 'Ana M.', city: 'Chișinău', rating: 5, text: 'Comand frecvent de aici. Prețurile sunt bune iar livrarea a venit în 8 zile, exact cum era anunțat.' },
  { name: 'Vladimir R.', city: 'Bălți', rating: 5, text: 'Am plătit cu cardul prin Paynet, totul a fost simplu și sigur. Recomand!' },
  { name: 'Ioana T.', city: 'Iași, România', rating: 4, text: 'Livrez în România fără probleme, tracking-ul coletului se vede direct în cont.' },
  { name: 'Sergiu D.', city: 'Cahul', rating: 5, text: 'Produsele corespund descrierii, iar suportul răspunde repede. Magazin de încredere.' },
];

const PRICE_RANGES = [
  { label: 'Sub 500', min: 0, max: 500 },
  { label: '500 – 1.000', min: 500, max: 1000 },
  { label: '1.000 – 5.000', min: 1000, max: 5000 },
  { label: '5.000 – 15.000', min: 5000, max: 15000 },
  { label: 'Peste 15.000', min: 15000, max: null },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { format } = useCurrency();
  const [query, setQuery] = useState('');
  const [latest, setLatest] = useState<ProductData[]>([]);
  const [deals, setDeals] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([
      supabase
        .from('products')
        .select('*, product_images(url, position)')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(8),
      supabase
        .from('products')
        .select('*, product_images(url, position)')
        .eq('is_active', true)
        .gt('discount_percent', 0)
        .order('discount_percent', { ascending: false })
        .limit(4),
    ]).then(([latestRes, dealsRes]) => {
      if (!alive) return;
      setLatest((latestRes.data as ProductData[]) ?? []);
      setDeals((dealsRes.data as ProductData[]) ?? []);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/produse?cautare=${encodeURIComponent(query)}`);
  };

  const GridSkeleton = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white border rounded-xl overflow-hidden">
          <div className="aspect-[4/3] skeleton" />
          <div className="p-4 space-y-2">
            <div className="h-4 skeleton rounded w-3/4" />
            <div className="h-4 skeleton rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      {/* HERO */}
      <section className="relative bg-ink-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/60 via-ink-950 to-ink-950" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-brand-600/20 border border-brand-500/40 text-brand-300 text-sm font-semibold px-4 py-1.5 rounded-full">
              <Percent size={16} /> Oferte exclusive — până la -30%
            </span>
            <h1 className="mt-5 text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
              Cumpără smart.
              <br />
              <span className="text-brand-500">Plătește simplu.</span>
            </h1>
            <p className="mt-4 text-lg text-gray-400">
              Mii de produse selectate, prețuri în MDL / EUR / USD, livrare în Moldova, România și
              Europa în 5–15 zile. Plată securizată prin Paynet.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ce cauți astăzi?"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl text-gray-900 bg-white outline-none focus:ring-4 focus:ring-brand-500/40 shadow-xl"
                />
              </div>
              <button
                type="submit"
                className="bg-brand-600 hover:bg-brand-500 text-white font-semibold px-8 py-3.5 rounded-xl transition shadow-xl"
              >
                Caută
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2">
              {PRICE_RANGES.map((r) => (
                <Link
                  key={r.label}
                  to={`/produse?pretMin=${r.min}${r.max ? `&pretMax=${r.max}` : ''}`}
                  className="bg-ink-900/80 border border-ink-700 rounded-full px-4 py-2 text-sm font-medium text-gray-300 hover:border-brand-500 hover:text-white transition"
                >
                  {r.label} {format(1).includes('€') ? '€' : format(1).includes('$') ? '$' : 'MDL'}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BENEFICII */}
      <section className="bg-ink-900 border-b border-ink-800">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 text-gray-300">
            <Truck className="text-brand-500" size={24} />
            <div>
              <p className="font-semibold text-white text-sm">Livrare 5–15 zile</p>
              <p className="text-xs text-gray-500">Moldova, România, Europa — tracking inclus</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-gray-300">
            <ShieldCheck className="text-brand-500" size={24} />
            <div>
              <p className="font-semibold text-white text-sm">Plată securizată</p>
              <p className="text-xs text-gray-500">Card bancar prin Paynet / transfer</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-gray-300">
            <Globe className="text-brand-500" size={24} />
            <div>
              <p className="font-semibold text-white text-sm">Expediere internațională</p>
              <p className="text-xs text-gray-500">Alege țara la finalizarea comenzii</p>
            </div>
          </div>
        </div>
      </section>

      {/* OFERTE */}
      {deals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <Flame className="text-brand-600" size={26} />
              <div>
                <h2 className="text-2xl font-bold text-ink-900">Oferte săptămânii</h2>
                <p className="text-sm text-gray-500">Reduceri reale, valabile până la epuizarea stocului</p>
              </div>
            </div>
            <Link to="/produse" className="flex items-center gap-1 text-brand-600 font-semibold hover:underline">
              Toate produsele <ArrowRight size={16} />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {deals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* CATEGORII */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <h2 className="text-2xl font-bold text-ink-900">Categorii</h2>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = ICONS[cat.icon] ?? Laptop;
            return (
              <Link
                key={cat.slug}
                to={`/produse?categoria=${cat.slug}`}
                className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col items-center gap-3 hover:border-brand-500 hover:shadow-lg hover:-translate-y-1 transition-all text-center"
              >
                <span className="w-12 h-12 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Icon size={24} />
                </span>
                <span className="text-sm font-semibold text-ink-900">{cat.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PRODUSE NOI */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-ink-900">Produse noi</h2>
          <Link to="/produse" className="flex items-center gap-1 text-brand-600 font-semibold hover:underline">
            Vezi toate <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-6">
          {loading ? (
            <GridSkeleton />
          ) : latest.length === 0 ? (
            <p className="text-gray-500">Catalogul se încarcă sau este momentan gol.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {latest.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RECENZII */}
      <section className="bg-ink-950 border-t border-ink-800">
        <div className="max-w-7xl mx-auto px-4 py-14">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white">Ce spun clienții noștri</h2>
            <p className="text-gray-500 mt-1">Peste 10.000 de comenzi livrate cu succes</p>
          </div>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-ink-900 border border-ink-800 rounded-xl p-6 hover:border-brand-600/50 transition">
                <Stars rating={t.rating} />
                <p className="mt-3 text-sm text-gray-300 leading-relaxed">„{t.text}"</p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold">
                    {t.name[0]}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-400">
            <Star size={16} className="text-amber-400" fill="currentColor" />
            <span className="font-semibold text-white">4.8 / 5</span> — scor mediu din 2.340 recenzii verificate
          </div>
        </div>
      </section>
    </div>
  );
}
