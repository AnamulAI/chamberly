import { useI18n } from '../i18n';

export default function LanguageToggle() {
  const { lang, t, setLang } = useI18n();

  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
      className="text-small font-semibold text-brand-600 hover:text-brand-800 border border-brand-200 hover:border-brand-400 rounded-btn px-3 h-9 min-h-[36px] transition-colors bg-surface-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      aria-label={t.langToggleLabel}
    >
      {t.langToggleLabel}
    </button>
  );
}
