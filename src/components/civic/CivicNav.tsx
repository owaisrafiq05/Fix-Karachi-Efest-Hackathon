import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import LanguageToggle from '../common/LanguageToggle';

export default function CivicNav() {
  const { isAuthenticated } = useAuth();
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/public" className="font-bold text-green-700 dark:text-green-400 text-lg">
          {t('appName')}
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link to="/public" className="text-gray-600 dark:text-gray-300 hover:text-green-600">{t('publicDashboard')}</Link>
          <Link to="/report" className="text-gray-600 dark:text-gray-300 hover:text-green-600">{t('reportIssue')}</Link>
          <LanguageToggle />
          {isAuthenticated ? (
            <Link to="/" className="px-3 py-1.5 bg-green-600 text-white rounded-lg">{t('dashboard')}</Link>
          ) : (
            <Link to="/login" className="px-3 py-1.5 bg-green-600 text-white rounded-lg">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
