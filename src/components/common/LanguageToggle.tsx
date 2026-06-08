import { useI18n } from '../../context/I18nContext';

export default function LanguageToggle() {
  const { locale, setLocale } = useI18n();

  return (
    <div className="flex items-center rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden text-sm">
      <button
        onClick={() => setLocale('en')}
        className={`px-2.5 py-1.5 ${locale === 'en' ? 'bg-green-600 text-white' : 'text-gray-600 dark:text-gray-400'}`}
      >
        EN
      </button>
      <button
        onClick={() => setLocale('ur')}
        className={`px-2.5 py-1.5 ${locale === 'ur' ? 'bg-green-600 text-white' : 'text-gray-600 dark:text-gray-400'}`}
      >
        اردو
      </button>
    </div>
  );
}
