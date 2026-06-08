import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { jwtDecode } from 'jwt-decode';

interface Scrap {
  _id: string;
  name: string;
  description: string;
  trackingId: string;
  status: string;
}

interface JwtPayload {
  id: string;
  role: string;
}

export default function ScanQR() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [scanner, setScanner] = useState<any>(null);
  const [scrap, setScrap] = useState<Scrap | null>(null);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [driverId, setDriverId] = useState('');

  useEffect(() => {
    // Get driverId from JWT token
    const getDriverId = () => {
      try {
        const token = document.cookie.split('; ')
          .find(row => row.startsWith('token='))
          ?.split('=')[1];

        if (token) {
          const decoded = jwtDecode<JwtPayload>(token);
          setDriverId(decoded.id);
          return decoded.id;
        }
        return '';
      } catch (error) {
        console.error('Error decoding token:', error);
        return '';
      }
    };

    getDriverId();
  }, []);

  useEffect(() => {
    const trackingId = searchParams.get('trackingId');
    if (trackingId) {
      setScrap({ _id: '', name: '', description: '', trackingId, status: 'scheduled' });
    }
  }, [searchParams]);

  useEffect(() => {
    if (!scrap?.trackingId) {
      const scanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        false
      );

      scanner.render(onScanSuccess, onScanFailure);
      setScanner(scanner);

      return () => {
        scanner.clear();
      };
    }
  }, [scrap]);

  const onScanSuccess = async (decodedText: string) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3000/api/scraps/tracking/${decodedText}`);
      if (!response.ok) throw new Error('Scrap not found');
      const data = await response.json();
      setScrap(data);
      if (scanner) {
        scanner.clear();
      }
    } catch (error) {
      toast.error('Invalid QR code');
    } finally {
      setLoading(false);
    }
  };

  const onScanFailure = (error: any) => {
    console.warn(`QR scan error: ${error}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scrap || !driverId) return;

    try {
      setLoading(true);
      const response = await fetch('http://localhost:3000/api/pickup/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trackingId: scrap.trackingId,
          driverId: driverId,
          location,
          notes,
        }),
      });

      if (!response.ok) throw new Error('Failed to update scrap status');
      
      toast.success('Scrap collected successfully');
      navigate('/pickup/history');
    } catch (error) {
      toast.error('Failed to update scrap status');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Scan QR Code</h1>

      {!scrap ? (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div id="reader" className="w-full max-w-md mx-auto"></div>
          <div className="mt-6 text-center">
            <p className="text-gray-500">Or</p>
            <button
              onClick={() => document.getElementById('file-input')?.click()}
              className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Upload QR Code Image
            </button>
            <input
              id="file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = async (event) => {
                    try {
                      const response = await fetch('http://localhost:3000/api/upload', {
                        method: 'POST',
                        body: file,
                      });
                      const { url } = await response.json();
                      onScanSuccess(url);
                    } catch (error) {
                      toast.error('Failed to process QR code image');
                    }
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">{scrap.name}</h2>
          <p className="text-gray-700 mb-4">{scrap.description}</p>
          <p className="text-sm text-gray-500 mb-4">Tracking ID: {scrap.trackingId}</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={3}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Mark as Collected'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
} 