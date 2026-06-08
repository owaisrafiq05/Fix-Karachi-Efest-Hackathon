import React, { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import PageMeta from '../../components/common/PageMeta';
import { useI18n } from '../../context/I18nContext';
import { API_URL } from '../../config/api';

export default function CivicAnalytics() {
  const { t } = useI18n();
  const [trend, setTrend] = useState<{ _id: string; reported: number; resolved: number }[]>([]);
  const [priorityQueue, setPriorityQueue] = useState<{ title: string; priorityScore: number; category: string }[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/civic/analytics`)
      .then((r) => r.json())
      .then((data) => {
        setTrend(data.trend || []);
        setPriorityQueue(data.priorityQueue || []);
      });
  }, []);

  const chartOptions: ApexOptions = {
    chart: { type: 'area', toolbar: { show: false }, fontFamily: 'inherit' },
    colors: ['#3b82f6', '#22c55e'],
    xaxis: { categories: trend.map((d) => d._id) },
    stroke: { curve: 'smooth' },
    dataLabels: { enabled: false },
    legend: { position: 'top' },
  };

  const categoryCounts = priorityQueue.reduce<Record<string, number>>((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + 1;
    return acc;
  }, {});

  const pieOptions: ApexOptions = {
    chart: { type: 'donut' },
    labels: Object.keys(categoryCounts).map((c) => t(`categories.${c}`)),
    legend: { position: 'bottom' },
  };

  return (
    <>
      <PageMeta title={`${t('analytics')} | Fix Karachi`} description={t('tagline')} />
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('analytics')}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
            <h2 className="font-semibold mb-4">30-Day Report Trend</h2>
            <Chart
              options={chartOptions}
              series={[
                { name: 'Reported', data: trend.map((d) => d.reported) },
                { name: 'Resolved', data: trend.map((d) => d.resolved) },
              ]}
              type="area"
              height={280}
            />
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
            <h2 className="font-semibold mb-4">Open Issues by Category</h2>
            {Object.keys(categoryCounts).length > 0 ? (
              <Chart
                options={pieOptions}
                series={Object.values(categoryCounts)}
                type="donut"
                height={280}
              />
            ) : (
              <p className="text-gray-500 text-sm">No open issues data yet</p>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
          <h2 className="font-semibold mb-4">{t('priorityQueue')} — Smart Prioritization</h2>
          <div className="space-y-2">
            {priorityQueue.slice(0, 10).map((r, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 text-center font-bold text-amber-600">{r.priorityScore}</div>
                <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-red-500 rounded-full"
                    style={{ width: `${Math.min(100, r.priorityScore * 3)}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400 w-48 truncate">{r.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
