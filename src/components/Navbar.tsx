import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, User, LogOut, Store, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { useCurrency, type Currency } from '@/lib/currency';

const CURRENCIES: Currency[] = ['MDL', 'EUR', 'USD'];

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth();
  const { count } = useCart();
  const { currency, setCurrency } = useCurrency();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/produse?cautare=${encodeURIComponent(query)}`);
    setQuery('');
  };

  const handleSignOut = async () => {
    await signOut();
    setMenuOpen(false);
    navigate('/');
  };

  const navLinkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive ? 'text-brand-400 bg-ink-800' : 'text-gray-300 hover:text-white hover:bg-ink-800'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-ink-950 border-b border-ink-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="w-9 h-9 bg-brand-600 text-white rounded-xl flex items-center justify-center">
            <Store size={20} />
          </span>
          <span className="text-xl font-extrabold text-white">
            Market<span className="text-brand-500">.MD</span>
          </span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl hidden sm:flex">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Caută produse..."
              className="w-full pl-10 pr-4 py-2.5 bg-ink-900 border border-ink-700 rounded-l-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-brand-600 hover:bg-brand-700 text-white px-5 rounded-r-lg font-medium transition"
          >
            Caută
          </button>
        </form>

        <nav className="ml-auto flex items-center gap-1">
          <div className="hidden md:flex items-center bg-ink-900 border border-ink-700 rounded-lg overflow-hidden mr-1">
            {CURRENCIES.map((c) => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                className={`px-2.5 py-1.5 text-xs font-bold transition ${
                  currency === c
                    ? 'bg-brand-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <NavLink to="/produse" className={navLinkCls}>
            Produse
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-brand-600 text-white hover:bg-brand-700 transition"
            >
              <ShieldCheck size={16} /> Admin
            </NavLink>
          )}
          <Link
            to="/cos"
            className="relative px-3 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-ink-800"
            aria-label="Coș de cumpărături"
          >
            <ShoppingBag size={20} />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-600 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:bg-ink-800"
              >
                <span className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold">
                  {(user.email ?? 'U')[0].toUpperCase()}
                </span>
                <span className="hidden md:inline">Cont</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-ink-900 border border-ink-700 rounded-xl shadow-xl py-2">
                  <Link
                    to="/comenzile-mele"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-200 hover:bg-ink-800"
                  >
                    <ShoppingBag size={16} /> Comenzile mele
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-brand-400 hover:bg-ink-800"
                  >
                    <LogOut size={16} /> Ieși din cont
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/logare"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-brand-600 text-white hover:bg-brand-700 transition"
            >
              Intră în cont
            </Link>
          )}
        </nav>
      </div>
      <div className="sm:hidden flex items-center justify-center gap-1 pb-2">
        {CURRENCIES.map((c) => (
          <button
            key={c}
            onClick={() => setCurrency(c)}
            className={`px-3 py-1 text-xs font-bold rounded-full transition ${
              currency === c ? 'bg-brand-600 text-white' : 'bg-ink-900 text-gray-400 border border-ink-700'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
    </header>
  );
}
