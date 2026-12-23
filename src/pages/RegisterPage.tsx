import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const from = location.state?.from || '/';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);
    if (error) {
      if (error.message.includes('already registered')) {
        setError('Acest email este deja înregistrat.');
      } else if (error.message.includes('Password')) {
        setError('Parola trebuie să aibă minim 6 caractere.');
      } else {
        setError('Nu am putut crea contul. Încearcă din nou.');
      }
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-center text-gray-900">Creează un cont</h1>
      <p className="text-center text-gray-500 mt-2">
        Cumpără online, urmărește comenzile și administrează-ți contul.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 bg-white p-8 rounded-2xl shadow-sm border">
        {error && (
          <div className="bg-red-50 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nume complet</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
            placeholder="Ion Popescu"
          />
        </div>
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
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
            placeholder="minim 6 caractere"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition"
        >
          {loading ? 'Se creează...' : 'Înregistrare'}
        </button>
        <p className="text-center text-sm text-gray-600">
          Ai deja cont?{' '}
          <Link to="/logare" state={{ from }} className="text-teal-600 font-semibold hover:underline">
            Conectează-te
          </Link>
        </p>
      </form>
    </div>
  );
}
