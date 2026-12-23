import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ShoppingBag } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/constants';
import type { ProductData } from '@/components/ProductCard';
import ProductCard from '@/components/ProductCard';

const PAGE_SIZE = 24;

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = searchParams.get('cautare') ?? '';
  const categorySlug = searchParams.get('categoria') ?? '';
  const valuta = searchParams.get('valuta') ?? 'MDL';
  const pretMin = searchParams.get('pretMin');
  const pretMax = searchParams.get('pretMax');

  const category = CATEGORIES.find((c) => c.slug === categorySlug);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
    setPage(0);
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);

    let query = supabase
      .from('products')
      .select('*, product_images(url, position)', { count: 'exact' })
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

    if (q) query = query.ilike('name', `%${q}%`);
    if (category) query = query.eq('category', category.name);
    if (pretMin) query = query.gte('price_mdl', Number(pretMin));
    if (pretMax) query = query.lte('price_mdl', Number(pretMax));

    query.then(({ data, count }) => {
      if (!alive) return;
      setProducts((data as ProductData[]) ?? []);
      setTotal(count ?? 0);
      setLoading(false);
    });

    return () => {
      alive = false;
    };
  }, [q, category?.name, pretMin, pretMax, valuta, page]);

  const subcategories = category ? category.subcategories : [];

  const Filters = (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 mb-2">Categorie</h3>
        <select
          value={categorySlug}
          onChange={(e) => setParam('categoria', e.target.value)}
          className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
        >
          <option value="">Toate categoriile</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      {subcategories.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Subcategorie</h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setParam('subcategoria', '')}
              className={`text-xs px-3 py-1.5 rounded-full border transition ${
                !searchParams.get('subcategoria')
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'hover:border-teal-500'
              }`}
            >
              Toate
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub}
                onClick={() => setParam('subcategoria', sub)}
                className={`text-xs px-3 py-1.5 rounded-full border transition ${
                  searchParams.get('subcategoria') === sub
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'hover:border-teal-500'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="font-semibold text-gray-900 mb-2">Preț ({valuta})</h3>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={pretMin ?? ''}
            onBlur={(e) => setParam('pretMin', e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
          />
          <input
            type="number"
            placeholder="Max"
            defaultValue={pretMax ?? ''}
            onBlur={(e) => setParam('pretMax', e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
          />
        </div>
      </div>

      {(q || categorySlug || pretMin || pretMax) && (
        <button
          onClick={() => setSearchParams(new URLSearchParams())}
          className="w-full text-sm text-red-600 border border-red-200 hover:bg-red-50 rounded-lg py-2 transition"
        >
          Resetează filtrele
        </button>
      )}
    </div>
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="hidden md:block w-64 shrink-0">
          <div className="bg-white border rounded-xl p-5 sticky top-20">
            <div className="flex items-center gap-2 mb-4 font-bold text-gray-900">
              <SlidersHorizontal size={18} /> Filtre
            </div>
            {Filters}
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {category ? category.name : 'Toate produsele'}
              </h1>
              <p className="text-sm text-gray-500">{total} produse</p>
            </div>
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="md:hidden flex items-center gap-2 border rounded-lg px-4 py-2 text-sm font-medium"
            >
              <SlidersHorizontal size={16} /> Filtre
            </button>
          </div>

          {q && (
            <p className="mt-2 text-sm text-gray-600">
              Rezultate pentru „{q}"{' '}
              <button onClick={() => setParam('cautare', '')} className="text-teal-700 hover:underline">
                șterge
              </button>
            </p>
          )}

          {loading ? (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white border rounded-xl overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-gray-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="mt-10 text-center bg-white border rounded-xl py-16">
              <ShoppingBag size={40} className="mx-auto text-gray-300" />
              <p className="mt-4 font-semibold text-gray-900">Niciun produs găsit</p>
              <p className="text-sm text-gray-500 mt-1">Încearcă alte filtre.</p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={`w-10 h-10 rounded-lg border font-medium transition ${
                    page === i ? 'bg-teal-600 text-white border-teal-600' : 'hover:border-teal-500'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Filtre</h2>
              <button onClick={() => setMobileFiltersOpen(false)}>
                <X size={22} />
              </button>
            </div>
            {Filters}
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full mt-6 bg-teal-600 text-white font-semibold py-3 rounded-xl"
            >
              Vezi rezultatele
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
