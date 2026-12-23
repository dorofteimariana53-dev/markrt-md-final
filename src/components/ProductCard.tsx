import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, MapPin, Star } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { useAuth } from '@/lib/auth';
import { useCurrency } from '@/lib/currency';

export interface ProductData {
  id: string;
  name: string;
  description: string;
  price_mdl: number;
  price_eur: number | null;
  category: string;
  subcategory: string;
  city: string;
  stock: number;
  is_active: boolean;
  discount_percent: number;
  is_new: boolean;
  is_top: boolean;
  rating: number;
  reviews_count: number;
  product_images?: { url: string; position: number }[];
}

export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= Math.round(rating) ? 'text-amber-400' : 'text-gray-300'}
          fill={i <= Math.round(rating) ? 'currentColor' : 'none'}
        />
      ))}
    </span>
  );
}

export default function ProductCard({ product }: { product: ProductData }) {
  const { add } = useCart();
  const { user } = useAuth();
  const { format } = useCurrency();
  const [justAdded, setJustAdded] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1500);
    return () => clearTimeout(t);
  }, [justAdded]);

  const cover =
    product.product_images && product.product_images.length > 0
      ? product.product_images[0].url
      : null;

  const price = Number(product.price_mdl);
  const discounted =
    product.discount_percent > 0
      ? Math.round(price * (1 - product.discount_percent / 100))
      : price;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add({
      id: product.id,
      name: product.name,
      price_mdl: discounted,
      image: cover,
    });
    setJustAdded(true);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-xl hover:border-brand-300 hover:-translate-y-1 transition-all duration-300 overflow-hidden group flex flex-col">
      <Link to={`/produs/${product.id}`} className="block relative">
        <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
          {!imgLoaded && <div className="absolute inset-0 skeleton" />}
          {cover ? (
            <img
              src={cover}
              alt={product.name}
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgLoaded(true)}
              className={`w-full h-full object-cover group-hover:scale-110 transition duration-500 ${imgLoaded ? '' : 'opacity-0'}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag size={40} className="text-gray-300" />
            </div>
          )}
        </div>

        <div className="absolute top-2 left-2 flex flex-col gap-1.5">
          {product.discount_percent > 0 && (
            <span className="bg-brand-600 text-white text-xs font-extrabold px-2.5 py-1 rounded-md shadow">
              -{product.discount_percent}%
            </span>
          )}
          {product.is_new && (
            <span className="bg-ink-900 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow">
              NOU
            </span>
          )}
          {product.is_top && (
            <span className="bg-amber-500 text-white text-xs font-bold px-2.5 py-1 rounded-md shadow">
              TOP VÂNZĂRI
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link to={`/produs/${product.id}`}>
          <h3 className="font-semibold text-ink-900 line-clamp-2 group-hover:text-brand-600 transition">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5">
          <Stars rating={product.rating} />
          <span className="text-xs text-gray-400">({product.reviews_count})</span>
        </div>

        <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
          <span className="text-lg font-extrabold text-brand-600">{format(discounted)}</span>
          {product.discount_percent > 0 && (
            <span className="text-sm text-gray-400 line-through">{format(price)}</span>
          )}
        </div>

        <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
          <MapPin size={14} /> {product.city}
        </div>

        <div className="mt-auto pt-3">
          <button
            onClick={handleAdd}
            disabled={product.stock === 0 || !user}
            title={!user ? 'Conectează-te pentru a cumpăra' : ''}
            className={`w-full font-semibold py-2.5 rounded-lg text-sm transition flex items-center justify-center gap-2 ${
              product.stock === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-ink-900 hover:bg-brand-600 text-white'
            }`}
          >
            <ShoppingBag size={16} />
            {product.stock === 0 ? 'Indisponibil' : justAdded ? 'Adăugat!' : 'Adaugă în coș'}
          </button>
        </div>
      </div>
    </div>
  );
}
