import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import PageMeta from '../../components/common/PageMeta';
import CivicNav from '../../components/civic/CivicNav';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { useOfflineSync } from '../../hooks/useOfflineSync';
import { API_URL, getAuthHeaders } from '../../config/api';
import { queueOfflineReport, compressImage } from '../../utils/offlineQueue';

const CATEGORIES = [
  'garbage_overflow', 'illegal_dumping', 'e_waste', 'sewerage_leak',
  'pothole', 'broken_streetlight', 'recyclable_waste', 'other'
];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];

export default function ReportIssue() {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isOnline, pendingCount } = useOfflineSync();

  const [form, setForm] = useState({
    title: '', description: '', category: 'garbage_overflow',
    severity: 'medium', isEmergency: false,
    location: { lat: 24.8607, lng: 67.0011, address: 'Karachi', area: '' }
  });
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const captureGPS = () => {
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          location: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            address: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
            area: f.location.area
          }
        }));
        setGpsLoading(false);
        toast.success('GPS location captured');
      },
      () => {
        setGpsLoading(false);
        toast.error('Could not get GPS. Using Karachi default.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const compressed = await Promise.all(
      Array.from(files).slice(0, 2).map((f) => compressImage(f))
    );
    setImages((prev) => [...prev, ...compressed].slice(0, 3));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Title and description are required');
      return;
    }

    setLoading(true);
    const payload = {
      ...form,
      images,
      reporterName: user?.name || 'Citizen',
      severity: form.isEmergency ? 'critical' : form.severity,
    };

    try {
      if (!isOnline) {
        queueOfflineReport(payload);
        toast.success(t('offlineQueued'));
        navigate('/public');
        return;
      }

      const res = await fetch(`${API_URL}/civic`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }

      toast.success(t('reportSubmitted'));
      navigate('/public');
    } catch (err) {
      queueOfflineReport(payload);
      toast.success(t('offlineQueued'));
      navigate('/public');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta title={`${t('reportIssue')} | Fix Karachi`} description={t('tagline')} />
      <CivicNav />
      <div className="max-w-2xl mx-auto p-4 md:p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('reportIssue')}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{t('citizenAction')}</p>
          {!isOnline && (
            <span className="inline-block mt-2 px-3 py-1 text-sm bg-amber-100 text-amber-800 rounded-full">
              {t('offlineMode')} {pendingCount > 0 && `(${pendingCount} pending)`}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
          <div>
            <label className="block text-sm font-medium mb-1">{t('reportTitle')}</label>
            <input
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent px-4 py-2.5"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Garbage heap near main road"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('description')}</label>
            <textarea
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent px-4 py-2.5 min-h-[100px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('category')}</label>
              <select
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent px-4 py-2.5"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{t(`categories.${c}`)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('severity')}</label>
              <select
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent px-4 py-2.5"
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>{t(`severities.${s}`)}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('location')} / Area</label>
            <div className="flex gap-2 mb-2">
              <input
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-700 bg-transparent px-4 py-2.5"
                placeholder="Area name (e.g. Saddar, Clifton)"
                value={form.location.area}
                onChange={(e) => setForm({ ...form, location: { ...form.location, area: e.target.value } })}
              />
              <button
                type="button"
                onClick={captureGPS}
                disabled={gpsLoading}
                className="px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm whitespace-nowrap hover:bg-green-700"
              >
                {gpsLoading ? '...' : t('useGPS')}
              </button>
            </div>
            <p className="text-xs text-gray-500">
              GPS: {form.location.lat.toFixed(4)}, {form.location.lng.toFixed(4)}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('photoEvidence')}</label>
            <input type="file" accept="image/*" multiple onChange={handleImage} className="text-sm" />
            {images.length > 0 && (
              <div className="flex gap-2 mt-2">
                {images.map((img, i) => (
                  <img key={i} src={img} alt="" className="w-16 h-16 object-cover rounded-lg" />
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-3 p-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isEmergency}
              onChange={(e) => setForm({ ...form, isEmergency: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium text-red-700 dark:text-red-400">{t('emergency')}</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition disabled:opacity-50"
          >
            {loading ? '...' : t('submitReport')}
          </button>
        </form>
      </div>
    </>
  );
}
