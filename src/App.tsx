import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from '@/lib/auth';
import { CartProvider } from '@/lib/cart';
import { CurrencyProvider } from '@/lib/currency';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomePage from '@/pages/HomePage';
import ProductsPage from '@/pages/ProductsPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import CartPage from '@/pages/CartPage';
import CheckoutPage from '@/pages/CheckoutPage';
import MyOrdersPage from '@/pages/MyOrdersPage';
import AdminPage from '@/pages/AdminPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import LegalPage from '@/pages/LegalPage';

function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center">
      <p className="text-7xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Pagina nu a fost găsită</h1>
      <p className="text-gray-500 mt-2">Link-ul pe care l-ai deschis nu există sau a fost mutat.</p>
      <Link
        to="/"
        className="inline-block mt-6 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-xl transition"
      >
        Înapoi la pagina principală
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/produse" element={<ProductsPage />} />
                <Route path="/produs/:id" element={<ProductDetailPage />} />
                <Route path="/cos" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/comenzile-mele" element={<MyOrdersPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/logare" element={<LoginPage />} />
                <Route path="/inregistrare" element={<RegisterPage />} />
                <Route path="/termeni" element={<LegalPage page="termeni" />} />
                <Route path="/livrare-retur" element={<LegalPage page="livrare" />} />
                <Route path="/confidentialitate" element={<LegalPage page="confidentialitate" />} />
                <Route path="/contact" element={<LegalPage page="contact" />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
        </CartProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
}
