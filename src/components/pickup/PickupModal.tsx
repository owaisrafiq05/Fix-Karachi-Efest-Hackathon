import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

interface PickupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStatusUpdate: (trackingId: string, status: string) => void;
  selectedDriver: {
    _id: string;
    id: string;
    name: string;
    vehicleNumber: string;
  };
}

const PickupModal: React.FC<PickupModalProps> = ({
  isOpen,
  onClose,
  onStatusUpdate,
  selectedDriver
}) => {
  const [trackingId, setTrackingId] = useState('');
  const [scannedScrap, setScannedScrap] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingId) {
      toast.error('Please enter a tracking ID');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/pickup/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trackingId,
          driverId: selectedDriver.id
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to scan QR code');
      }

      const data = await response.json();
      setScannedScrap(data);
      toast.success('Scrap found successfully');
    } catch (error) {
      toast.error('Failed to scan QR code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = (status: string) => {
    if (scannedScrap) {
      onStatusUpdate(scannedScrap.trackingId, status);
      setScannedScrap(null);
      setTrackingId('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Scan QR Code</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleScan} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tracking ID
            </label>
            <input
              type="text"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter tracking ID or scan QR code"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {isLoading ? 'Scanning...' : 'Scan'}
          </button>
        </form>

        {scannedScrap && (
          <div className="mt-6 space-y-4">
            <h3 className="font-semibold">Scrap Details</h3>
            <div className="space-y-2">
              <p><span className="font-medium">Name:</span> {scannedScrap.name}</p>
              <p><span className="font-medium">Category:</span> {scannedScrap.category}</p>
              <p><span className="font-medium">Status:</span> {scannedScrap.status}</p>
            </div>

            <div className="flex gap-2">
              {scannedScrap.status === 'scheduled' && (
                <button
                  onClick={() => handleStatusUpdate('collected')}
                  className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
                >
                  Mark as Collected
                </button>
              )}
              {scannedScrap.status === 'collected' && (
                <button
                  onClick={() => handleStatusUpdate('delivered')}
                  className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
                >
                  Mark as Delivered
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PickupModal; 