import { useI18n } from '../i18n';

export default function LanguageToggle() {
  const { lang, t, setLang } = useI18n();

  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
      className="text-sm font-medium text-green-700 hover:text-green-900 border border-green-300 hover:border-green-500 rounded-md px-3 py-1 transition-colors bg-white"
      aria-label={t.langToggleLabel}
    >
      {t.langToggleLabel}
    </button>
  );
}
