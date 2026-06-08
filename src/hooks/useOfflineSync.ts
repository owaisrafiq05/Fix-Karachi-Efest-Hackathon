import { useEffect, useState, useCallback } from 'react';
import { API_URL, getAuthHeaders } from '../config/api';
import { getOfflineQueue, clearOfflineQueue } from '../utils/offlineQueue';
import { toast } from 'sonner';

export const useOfflineSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(getOfflineQueue().length);
  const [syncing, setSyncing] = useState(false);

  const syncQueue = useCallback(async () => {
    const queue = getOfflineQueue();
    if (queue.length === 0 || !navigator.onLine) return;

    setSyncing(true);
    try {
      const res = await fetch(`${API_URL}/civic/sync`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reports: queue }),
      });
      if (res.ok) {
        clearOfflineQueue();
        setPendingCount(0);
        toast.success(`Synced ${queue.length} offline report(s)`);
      }
    } catch {
      // will retry on next online event
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    const onOnline = () => { setIsOnline(true); syncQueue(); };
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    if (navigator.onLine) syncQueue();
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [syncQueue]);

  return { isOnline, pendingCount, syncing, syncQueue };
};
