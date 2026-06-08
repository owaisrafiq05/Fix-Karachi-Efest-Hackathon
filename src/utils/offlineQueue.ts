const QUEUE_KEY = 'fix_karachi_offline_queue';
const DEVICE_ID_KEY = 'fix_karachi_device_id';

export interface OfflineReport {
  offlineId: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  location: { lat: number; lng: number; address?: string; area?: string };
  images?: string[];
  isEmergency?: boolean;
  reporterName?: string;
  createdAt: string;
}

export const getDeviceId = (): string => {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = `device_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
};

export const getOfflineQueue = (): OfflineReport[] => {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
};

export const queueOfflineReport = (report: Omit<OfflineReport, 'offlineId' | 'createdAt'>): OfflineReport => {
  const entry: OfflineReport = {
    ...report,
    offlineId: `offline_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
  };
  const queue = getOfflineQueue();
  queue.push(entry);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  return entry;
};

export const clearOfflineQueue = () => localStorage.removeItem(QUEUE_KEY);

export const removeFromQueue = (offlineId: string) => {
  const queue = getOfflineQueue().filter((r) => r.offlineId !== offlineId);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
};

export const compressImage = (file: File, maxWidth = 800, quality = 0.6): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(maxWidth / img.width, 1);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};
