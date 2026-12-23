import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setError(
        error.message === 'Invalid login credentials'
          ? 'Email sau parolă incorectă.'
          : 'A apărut o eroare. Încearcă din nou.',
      );
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-center text-gray-900">Intră în cont</h1>
      <p className="text-center text-gray-500 mt-2">
        Conectează-te pentru a publica și administra anunțurile tale.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 bg-white p-8 rounded-2xl shadow-sm border">
        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
            placeholder="exemplu@mail.md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Parolă</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition"
        >
          {loading ? 'Se conectează...' : 'Conectare'}
        </button>
        <p className="text-center text-sm text-gray-600">
          Nu ai cont?{' '}
          <Link to="/inregistrare" state={{ from }} className="text-teal-600 font-semibold hover:underline">
            Înregistrează-te
          </Link>
        </p>
      </form>
    </div>
  );
}
