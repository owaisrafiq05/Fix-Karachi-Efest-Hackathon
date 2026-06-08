import React, { useEffect, useState } from 'react';
import PageMeta from '../../components/common/PageMeta';
import { useI18n } from '../../context/I18nContext';
import { API_URL, getAuthHeaders } from '../../config/api';
import { toast } from 'sonner';

interface Report {
  _id: string;
  title: string;
  category: string;
  status: string;
  severity: string;
  priorityScore: number;
  location: { area?: string };
  isEmergency: boolean;
  escalationLevel: number;
}

interface Assignee { _id: string; name: string; email: string }

export default function AuthorityDashboard() {
  const { t } = useI18n();
  const [stats, setStats] = useState<Record<string, number>>({});
  const [queue, setQueue] = useState<Report[]>([]);
  const [assignees, setAssignees] = useState<{ trucks: Assignee[]; centers: Assignee[] }>({ trucks: [], centers: [] });
  const [selectedAssignee, setSelectedAssignee] = useState<Record<string, string>>({});

  const load = async () => {
    try {
      const [dash, assign] = await Promise.all([
        fetch(`${API_URL}/authority/dashboard`, { headers: getAuthHeaders() }).then((r) => r.json()),
        fetch(`${API_URL}/authority/assignees`, { headers: getAuthHeaders() }).then((r) => r.json()),
      ]);
      setStats(dash.stats);
      setQueue(dash.priorityQueue);
      setAssignees(assign);
    } catch {
      toast.error('Failed to load authority dashboard');
    }
  };

  useEffect(() => { load(); }, []);

  const assign = async (reportId: string) => {
    const val = selectedAssignee[reportId];
    if (!val) return toast.error('Select an assignee');
    const [id, role] = val.split(':');
    await fetch(`${API_URL}/authority/reports/${reportId}/assign`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ assigneeId: id, assigneeRole: role }),
    });
    toast.success('Team assigned');
    load();
  };

  const resolve = async (reportId: string) => {
    await fetch(`${API_URL}/authority/reports/${reportId}/resolve`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ resolutionNotes: 'Resolved by Karachi Authority' }),
    });
    toast.success('Marked resolved');
    load();
  };

  const reject = async (reportId: string) => {
    await fetch(`${API_URL}/authority/reports/${reportId}/reject`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason: 'Spam or false report' }),
    });
    toast.success('Report rejected');
    load();
  };

  const escalate = async (reportId: string) => {
    await fetch(`${API_URL}/civic/${reportId}/escalate`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    toast.success('Escalated');
    load();
  };

  return (
    <>
      <PageMeta title={`${t('authorityPanel')} | Fix Karachi`} description={t('tagline')} />
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('authorityPanel')}</h1>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(stats).map(([key, val]) => (
            <div key={key} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
              <p className="text-2xl font-bold">{val}</p>
              <p className="text-xs text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <h2 className="font-semibold">{t('priorityQueue')}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left">Priority</th>
                  <th className="px-4 py-3 text-left">Issue</th>
                  <th className="px-4 py-3 text-left">Area</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {queue.map((r) => (
                  <tr key={r._id}>
                    <td className="px-4 py-3">
                      <span className={`font-bold ${r.priorityScore > 20 ? 'text-red-600' : 'text-amber-600'}`}>
                        {r.priorityScore}
                      </span>
                      {r.isEmergency && <span className="ml-1 text-xs bg-red-100 text-red-700 px-1 rounded">SOS</span>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{r.title}</p>
                      <p className="text-xs text-gray-500">{t(`categories.${r.category}`)}</p>
                    </td>
                    <td className="px-4 py-3">{r.location.area || 'Karachi'}</td>
                    <td className="px-4 py-3">{t(`statuses.${r.status}`)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 items-center">
                        <select
                          className="text-xs border rounded px-1 py-0.5"
                          value={selectedAssignee[r._id] || ''}
                          onChange={(e) => setSelectedAssignee({ ...selectedAssignee, [r._id]: e.target.value })}
                        >
                          <option value="">Assign to...</option>
                          {assignees.trucks.map((a) => (
                            <option key={a._id} value={`${a._id}:pickup_truck`}>{a.name} (Truck)</option>
                          ))}
                          {assignees.centers.map((a) => (
                            <option key={a._id} value={`${a._id}:collection_center`}>{a.name} (Center)</option>
                          ))}
                        </select>
                        <button onClick={() => assign(r._id)} className="text-xs px-2 py-1 bg-blue-600 text-white rounded">{t('assign')}</button>
                        <button onClick={() => resolve(r._id)} className="text-xs px-2 py-1 bg-green-600 text-white rounded">{t('resolve')}</button>
                        <button onClick={() => escalate(r._id)} className="text-xs px-2 py-1 bg-orange-600 text-white rounded">{t('escalate')}</button>
                        <button onClick={() => reject(r._id)} className="text-xs px-2 py-1 bg-gray-500 text-white rounded">{t('rejectSpam')}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
