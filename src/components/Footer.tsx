import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';
import { CATEGORIES, CITIES } from '@/lib/constants';

export default function Footer() {
  return (
    <footer className="bg-ink-950 text-gray-400 mt-16 border-t border-ink-800">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-8 h-8 bg-brand-600 text-white rounded-lg flex items-center justify-center">
              <Store size={18} />
            </span>
            <span className="text-lg font-bold text-white">Market.MD</span>
          </div>
          <p className="text-sm text-gray-500">
            Magazinul online de încredere din Moldova. Prețuri în MDL, EUR și USD, livrare internațională.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Categorii</h4>
          <ul className="space-y-1.5 text-sm">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link to={`/produse?categoria=${c.slug}`} className="hover:text-brand-400">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Informații</h4>
          <ul className="space-y-1.5 text-sm">
            <li><Link to="/termeni" className="hover:text-brand-400">Termeni și condiții</Link></li>
            <li><Link to="/livrare-retur" className="hover:text-brand-400">Politica de livrare și retur</Link></li>
            <li><Link to="/confidentialitate" className="hover:text-brand-400">Politica de confidențialitate</Link></li>
            <li><Link to="/contact" className="hover:text-brand-400">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">Livrăm în</h4>
          <ul className="space-y-1.5 text-sm mb-5">
            {CITIES.slice(0, 4).map((city) => (
              <li key={city}>{city}</li>
            ))}
            <li>Romania</li>
            <li>Europa / International</li>
          </ul>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-white text-ink-900 text-xs font-extrabold px-3 py-1.5 rounded-md">
              Paynet
            </span>
            <span className="bg-white text-blue-900 text-xs font-extrabold italic px-3 py-1.5 rounded-md">
              VISA
            </span>
            <span className="bg-white text-red-600 text-xs font-extrabold italic px-3 py-1.5 rounded-md">
              Mastercard
            </span>
          </div>
        </div>
      </div>
      <div className="border-t border-ink-800 py-4 text-center text-sm text-gray-600">
        © 2026 Market.MD — Magazin online din Moldova • Plăți securizate prin Paynet
      </div>
    </footer>
  );
}
