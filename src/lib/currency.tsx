import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Currency = 'MDL' | 'EUR' | 'USD';

export const RATES: Record<Currency, { perMdl: number; symbol: string }> = {
  MDL: { perMdl: 1, symbol: 'MDL' },
  EUR: { perMdl: 1 / 19.5, symbol: '€' },
  USD: { perMdl: 1 / 17.5, symbol: '$' },
};

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  format: (mdl: number) => string;
  convert: (mdl: number) => number;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

const STORAGE_KEY = 'marketmd-currency';

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'EUR' || saved === 'USD' || saved === 'MDL' ? saved : 'MDL';
  });

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem(STORAGE_KEY, c);
  };

  const value = useMemo<CurrencyContextValue>(() => {
    const { perMdl, symbol } = RATES[currency];
    const convert = (mdl: number) => {
      const v = mdl * perMdl;
      return currency === 'MDL' ? Math.round(v) : Math.round(v * 100) / 100;
    };
    const format = (mdl: number) => {
      const v = convert(mdl);
      return currency === 'MDL'
        ? new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 0 }).format(v) + ' ' + symbol
        : symbol + new Intl.NumberFormat('ro-MD', { maximumFractionDigits: 2 }).format(v);
    };
    return { currency, setCurrency, format, convert };
  }, [currency]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
