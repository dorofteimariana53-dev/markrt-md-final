import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';

export default function LegalPage({ page }: { page: 'termeni' | 'livrare' | 'confidentialitate' | 'contact' }) {
  const titles: Record<string, string> = {
    termeni: 'Termeni și condiții',
    livrare: 'Politica de livrare și retur',
    confidentialitate: 'Politica de confidențialitate',
    contact: 'Contact',
  };

  const sections: Record<string, { h: string; p: string }[]> = {
    termeni: [
      { h: '1. Despre Market.MD', p: 'Market.MD este un magazin online care vinde produse către clienți din Moldova, România și Europa. Prin plasarea unei comenzi, accepți termenii prezentați mai jos.' },
      { h: '2. Comenzi și prețuri', p: 'Prețurile sunt afișate în MDL, EUR și USD, cu conversie automată la cursul indicat. Prețul final al comenzii este cel afișat la momentul confirmării. Comanda devine fermă după confirmarea plății prin Paynet sau transfer bancar.' },
      { h: '3. Plăți', p: 'Plățile se realizează securizat prin Paynet Business (card bancar Visa/Mastercard, portofel electronic MIA, Apple Pay) sau prin transfer bancar. Market.MD nu stochează datele cardului tău.' },
      { h: '4. Responsabilități', p: 'Depunem eforturi pentru ca descrierile și pozele produselor să fie corecte. În cazul unor erori manifeste, te contactăm înainte de expediere și îți oferim anularea cu rambursare completă.' },
    ],
    livrare: [
      { h: 'Termen de livrare', p: 'Termenul standard de livrare este de 5–15 zile lucrătoare pentru Moldova, România și Europa, din momentul confirmării plății. Fiecare comandă primește un cod de urmărire a coletului, vizibil în secțiunea „Comenzile mele".' },
      { h: 'Tarife și țări', p: 'Livrăm în Moldova, România, Ucraina și în statele din Uniunea Europeană. Tariful exact se afișează înainte de plasarea comenzii, în funcție de țara și adresa selectate.' },
      { h: 'Retur în 14 zile', p: 'Ai dreptul de a returna produsul în 14 zile lucrătoare de la primire, dacă este neutilizat și în ambalajul original. Costurile de retur sunt suportate de cumpărător, cu excepția produselor defecte sau livrate greșit.' },
      { h: 'Rambursare', p: 'După primirea și verificarea produsului returnat, suma se rambursează în contul din care s-a făcut plata, în maximum 10 zile lucrătoare.' },
    ],
    confidentialitate: [
      { h: 'Datele colectate', p: 'Colectăm doar datele necesare procesării comenzilor: nume, telefon, email și adresa de livrare. Datele sunt stocate în Uniunea Europeană, pe infrastructură securizată Supabase.' },
      { h: 'Utilizarea datelor', p: 'Folosim datele exclusiv pentru prelucrarea comenzilor, comunicarea stării coletului și suportul clienți. Nu vindem și nu închiriem datele tale unor terți.' },
      { h: 'Plăți securizate', p: 'Plățile sunt procesate de Paynet Business, licențiat Banca Națională a Moldovei. Datele cardului tău ajung direct la Paynet, criptat, fără a trece prin serverele noastre.' },
      { h: 'Drepturile tale', p: 'Poți solicita oricând accesul, corectarea sau ștergerea datelor tale personale, scriindu-ne la adresa din pagina de contact.' },
    ],
    contact: [
      { h: 'Date de contact', p: 'Telefon: +373 60 000 000 (L–V, 09:00–18:00). Email: suport@market.md. Adresă corespondență: Chișinău, Republica Moldova.' },
      { h: 'Suport comenzi', p: 'Pentru întrebări despre o comandă, averea codului comenzii (ex: #AB12CD34) și codul de urmărire a coletului, scrie-ne sau sună — răspundem în maximum o zi lucrătoare.' },
      { h: 'Parteneriate', p: 'Pentru colaborări, dropshipping sau vânzare en-gross, scrie-ne la parteneri@market.md.' },
    ],
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3">
        <span className="w-11 h-11 rounded-xl bg-brand-600 text-white flex items-center justify-center">
          <FileText size={22} />
        </span>
        <h1 className="text-3xl font-bold text-ink-900">{titles[page]}</h1>
      </div>

      <div className="mt-8 space-y-6">
        {sections[page].map((s) => (
          <div key={s.h} className="bg-white border border-gray-200 rounded-2xl p-6">
            <h2 className="font-bold text-ink-900">{s.h}</h2>
            <p className="mt-2 text-gray-600 leading-relaxed">{s.p}</p>
          </div>
        ))}
      </div>

      <Link
        to="/"
        className="inline-block mt-8 text-brand-600 font-semibold hover:underline"
      >
        ← Înapoi la magazin
      </Link>
    </div>
  );
}
