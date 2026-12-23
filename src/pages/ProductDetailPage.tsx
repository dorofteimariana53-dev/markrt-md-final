import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Minus, Plus, Truck, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/lib/cart';
import { useAuth } from '@/lib/auth';
import { useCurrency } from '@/lib/currency';
import type { ProductData } from '@/components/ProductCard';
import ProductCard, { Stars } from '@/components/ProductCard';

interface ReviewData {
  id: string;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { add } = useCart();
  const { format } = useCurrency();
  const [product, setProduct] = useState<ProductData | null>(null);
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [related, setRelated] = useState<ProductData[]>([]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setProduct(null);
    setNotFound(false);
    setActiveImg(0);
    setQty(1);

    supabase
      .from('products')
      .select('*, product_images(url, position)')
      .eq('id', id)
      .maybeSingle()
      .then(async ({ data }) => {
        if (!alive) return;
        if (!data) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        setProduct(data as ProductData);
        setLoading(false);

        const [revRes, relRes] = await Promise.all([
          supabase
            .from('reviews')
            .select('*')
            .eq('product_id', id!)
            .order('created_at', { ascending: false })
            .limit(6),
          supabase
            .from('products')
            .select('*, product_images(url, position)')
            .eq('category', (data as ProductData).category)
            .eq('is_active', true)
            .neq('id', id!)
            .limit(4),
        ]);
        if (!alive) return;
        setReviews((revRes.data as ReviewData[]) ?? []);
        setRelated((relRes.data as ProductData[]) ?? []);
      });

    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1500);
    return () => clearTimeout(t);
  }, [justAdded]);

  const handleAdd = () => {
    if (!product) return;
    const price = Number(product.price_mdl);
    const discounted =
      product.discount_percent > 0
        ? Math.round(price * (1 - product.discount_percent / 100))
        : price;
    add(
      {
        id: product.id,
        name: product.name,
        price_mdl: discounted,
        image:
          product.product_images && product.product_images.length > 0
            ? product.product_images[0].url
            : null,
      },
      qty,
    );
    setJustAdded(true);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="animate-pulse grid lg:grid-cols-2 gap-8">
          <div className="aspect-[4/3] skeleton rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 skeleton rounded w-3/4" />
            <div className="h-6 skeleton rounded w-1/2" />
            <div className="h-32 skeleton rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold text-ink-900">Produsul nu a fost găsit</h1>
        <p className="text-gray-500 mt-2">Este posibil să nu mai fie disponibil.</p>
        <Link
          to="/produse"
          className="inline-block mt-6 bg-brand-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-brand-700 transition"
        >
          Vezi toate produsele
        </Link>
      </div>
    );
  }

  const images = product.product_images ?? [];
  const price = Number(product.price_mdl);
  const discounted =
    product.discount_percent > 0
      ? Math.round(price * (1 - product.discount_percent / 100))
      : price;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-600 transition"
      >
        <ArrowLeft size={16} /> Înapoi
      </button>

      <div className="mt-4 grid lg:grid-cols-2 gap-8">
        <div>
          <div className="relative aspect-[4/3] bg-gray-100 rounded-2xl overflow-hidden">
            {images.length > 0 ? (
              <img
                src={images[activeImg].url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ShoppingBag size={60} className="text-gray-300" />
              </div>
            )}
            {product.discount_percent > 0 && (
              <span className="absolute top-4 left-4 bg-brand-600 text-white text-sm font-extrabold px-3 py-1.5 rounded-lg shadow">
                -{product.discount_percent}%
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition ${
                    i === activeImg ? 'border-brand-600' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-bold text-ink-900">{product.name}</h1>

          <div className="mt-2 flex items-center gap-2">
            <Stars rating={product.rating} size={18} />
            <span className="text-sm text-gray-500">
              {product.rating.toFixed(1)} • {product.reviews_count} recenzii
            </span>
          </div>

          <div className="mt-4 flex items-end gap-3 flex-wrap">
            <span className="text-4xl font-extrabold text-brand-600">{format(discounted)}</span>
            {product.discount_percent > 0 && (
              <span className="text-xl text-gray-400 line-through mb-1">{format(price)}</span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span
              className={`px-3 py-1.5 rounded-full font-medium ${
                product.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}
            >
              {product.stock > 0 ? `În stoc: ${product.stock} buc.` : 'Stoc epuizat'}
            </span>
            {product.is_new && (
              <span className="bg-ink-900 text-white px-3 py-1.5 rounded-full font-bold">NOU</span>
            )}
            {product.is_top && (
              <span className="bg-amber-500 text-white px-3 py-1.5 rounded-full font-bold">TOP VÂNZĂRI</span>
            )}
            {product.subcategory && (
              <span className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
                {product.subcategory}
              </span>
            )}
          </div>

          <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-6">
            <h2 className="font-bold text-ink-900">Descriere</h2>
            <p className="mt-2 text-gray-700 whitespace-pre-wrap leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="mt-4 bg-white border border-gray-200 rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-2.5 hover:bg-gray-50"
                  aria-label="Scade cantitatea"
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center font-semibold">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock || 99, qty + 1))}
                  className="p-2.5 hover:bg-gray-50"
                  aria-label="Crește cantitatea"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                onClick={handleAdd}
                disabled={product.stock === 0 || !user}
                className={`flex-1 font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2 ${
                  product.stock === 0 || !user
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : justAdded
                      ? 'bg-emerald-600 text-white'
                      : 'bg-ink-900 hover:bg-brand-600 text-white'
                }`}
              >
                <ShoppingBag size={18} />
                {product.stock === 0
                  ? 'Indisponibil'
                  : justAdded
                    ? 'Adăugat în coș!'
                    : !user
                      ? 'Conectează-te pentru a cumpăra'
                      : 'Adaugă în coș'}
              </button>
            </div>
            {!user && (
              <p className="mt-3 text-sm text-gray-500">
                <Link to="/logare" state={{ from: `/produs/${product.id}` }} className="text-brand-600 font-semibold hover:underline">
                  Conectează-te
                </Link>{' '}
                sau{' '}
                <Link to="/inregistrare" state={{ from: `/produs/${product.id}` }} className="text-brand-600 font-semibold hover:underline">
                  înregistrează-te
                </Link>{' '}
                pentru a cumpăra.
              </p>
            )}
            <div className="mt-4 pt-4 border-t flex flex-wrap gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <Truck size={14} /> Livrare în 5–15 zile lucrătoare
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck size={14} /> Retur 14 zile
              </span>
            </div>
          </div>
        </div>
      </div>

      {reviews.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold text-ink-900">Recenzii clienți</h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((r) => (
              <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink-900 text-sm">{r.customer_name}</span>
                  <Stars rating={r.rating} />
                </div>
                <p className="mt-2 text-sm text-gray-600">{r.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-bold text-ink-900">Produse similare</h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
