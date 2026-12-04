import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import bn from './bn.json';
import en from './en.json';

export type Lang = 'bn' | 'en';
export type Strings = typeof bn;

const STORAGE_KEY = 'chamberly_lang';

function loadLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'bn') return stored;
  } catch {
    // ignore
  }
  return 'bn';
}

/**
 * Returns a Strings proxy that falls back to the English string when a key is
 * missing from the active language, and falls back to the key name itself only
 * as a last resort (so raw key names never reach the UI in normal operation).
 */
function withFallback(primary: Strings, fallback: Strings): Strings {
  return new Proxy(primary, {
    get(target, prop: string) {
      const val = target[prop as keyof Strings];
      if (val !== undefined && val !== '') return val;
      const fb = fallback[prop as keyof Strings];
      return fb !== undefined ? fb : prop;
    },
  }) as Strings;
}

const strings: Record<Lang, Strings> = {
  bn: withFallback(bn, en),
  en: withFallback(en, bn),
};

interface I18nContextValue {
  lang: Lang;
  t: Strings;
  setLang: (l: Lang) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // ignore
    }
  }, []);

  return (
    <I18nContext.Provider value={{ lang, t: strings[lang], setLang }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
