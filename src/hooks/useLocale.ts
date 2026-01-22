import { useState } from 'react';

export type Locale = 'pt-BR' | 'es-AR';

const getInitialLocale = (): Locale => {
  if (typeof window === 'undefined') return 'es-AR';
  const hostname = window.location.hostname;

  if (hostname.includes('.com.br')) {
    return 'pt-BR';
  } else if (hostname.includes('.com.ar')  || hostname.includes('localhost')) {
    return 'es-AR';
  }
  return 'es-AR';
};

export function useLocale(): Locale {
  const [locale] = useState<Locale>(getInitialLocale);
  return locale;
}