import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import PageMeta from '../../components/common/PageMeta';
import CivicNav from '../../components/civic/CivicNav';
import { useI18n } from '../../context/I18nContext';
import { API_URL, getAuthHeaders } from '../../config/api';
import { getDeviceId } from '../../utils/offlineQueue';
import { toast } from 'sonner';

interface CivicReport {
  _id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  priorityScore: number;
  location: { lat: number; lng: number; area?: string };
  verificationCount: number;
  isEmergency: boolean;
  createdAt: string;
}

interface PublicStats {
  total: number;
  open: number;
  resolved: number;
  escalated: number;
  emergency: number;
  byCategory: { _id: string; count: number }[];
  byArea: { _id: string; count: number }[];
}

const statusColor: Record<string, string> = {
  reported: '#f59e0b', verified: '#3b82f6', assigned: '#8b5cf6',
  in_progress: '#06b6d4', resolved: '#22c55e', escalated: '#ef4444', rejected: '#9ca3af'
};

export default function PublicDashboard() {
  const { t } = useI18n();
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await fetch(`${API_URL}/civic/public`);
      const data = await res.json();
      setReports(data.reports);
      setStats(data.stats);
    } catch {
      toast.error('Failed to load public dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); const iv = setInterval(load, 15000); return () => clearInterval(iv); }, []);

  const verify = async (id: string, type: 'confirm' | 'resolve' | 'false_report') => {
    try {
      await fetch(`${API_URL}/civic/${id}/verify`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ type, deviceId: getDeviceId() }),
      });
      toast.success('Verification recorded');
      load();
    } catch {
      toast.error('Verification failed');
    }
  };

  return (
    <>
      <PageMeta title={`${t('publicDashboard')} | Fix Karachi`} description={t('tagline')} />
      <CivicNav />
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('publicDashboard')}</h1>
            <p className="text-gray-500">{t('stats.transparency')} — Karachi civic issues in real time</p>
          </div>
          <Link to="/report" className="px-5 py-2.5 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700">
            + {t('reportIssue')}
          </Link>
        </div>

        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: t('stats.totalReports'), value: stats.total, color: 'bg-blue-500' },
              { label: t('stats.openIssues'), value: stats.open, color: 'bg-amber-500' },
              { label: t('stats.resolved'), value: stats.resolved, color: 'bg-green-500' },
              { label: 'Escalated', value: stats.escalated, color: 'bg-red-500' },
              { label: t('stats.emergency'), value: stats.emergency, color: 'bg-red-700' },
            ].map((s) => (
              <div key={s.label} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                <div className={`w-2 h-2 rounded-full ${s.color} mb-2`} />
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold">{t('heatmap')}</h2>
            </div>
            <MapContainer center={[24.8607, 67.0011]} zoom={11} style={{ height: 360, width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
              {reports.filter((r) => r.status !== 'resolved').map((r) => (
                <CircleMarker
                  key={r._id}
                  center={[r.location.lat, r.location.lng]}
                  radius={Math.max(6, (r.priorityScore || 5) / 2)}
                  pathOptions={{
                    color: statusColor[r.status] || '#888',
                    fillColor: statusColor[r.status] || '#888',
                    fillOpacity: 0.6,
                  }}
                >
                  <Popup>
                    <strong>{r.title}</strong><br />
                    {t(`categories.${r.category}`)}<br />
                    {t(`statuses.${r.status}`)} — Priority: {r.priorityScore}
                    {r.isEmergency && <><br /><b>EMERGENCY</b></>}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold">Recent Reports</h2>
            </div>
            <div className="max-h-[360px] overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <p className="p-4 text-gray-500">Loading...</p>
              ) : reports.slice(0, 15).map((r) => (
                <div key={r._id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{r.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {r.location.area || 'Karachi'} · {t(`categories.${r.category}`)} · {t(`statuses.${r.status}`)}
                      </p>
                    </div>
                    {r.isEmergency && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">SOS</span>}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => verify(r._id, 'confirm')} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                      {t('verify')} ({r.verificationCount})
                    </button>
                    <button onClick={() => verify(r._id, 'resolve')} className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200">
                      {t('markResolved')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {stats?.byArea && stats.byArea.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
            <h2 className="font-semibold mb-3">Top Affected Areas</h2>
            <div className="flex flex-wrap gap-2">
              {stats.byArea.map((a) => (
                <span key={a._id} className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm">
                  {a._id}: <strong>{a.count}</strong>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
