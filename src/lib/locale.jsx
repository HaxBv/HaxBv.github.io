import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { spanish } from '../data/spanish';

const storageKey = 'haxbv-language';
const LocaleContext = createContext(null);

function initialLanguage() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'en' || saved === 'es') return saved;
  } catch { /* Storage can be unavailable. */ }
  return /^es(?:-|$)/i.test(navigator.language) ? 'es' : 'en';
}

export function LocaleProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => ({
    language,
    chooseLanguage(next) {
      setLanguage(next);
      try { localStorage.setItem(storageKey, next); } catch { /* Keep the in-memory preference. */ }
    },
    t(message, params = {}) {
      const text = language === 'es' ? (spanish[message] ?? message) : message;
      return text.replace(/\{(\w+)\}/g, (match, key) => params[key] ?? match);
    },
  }), [language]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
