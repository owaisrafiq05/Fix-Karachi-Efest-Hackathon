import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import { jwtDecode } from 'jwt-decode';

interface Scrap {
  _id: string;
  name: string;
  description: string;
  quantity: number;
  weight: number;
  category: string;
  trackingId: string;
  status: string;
  trackingStages: Array<{
    stage: string;
    timestamp: string;
    notes: string;
    location: string;
    handledBy: string;
  }>;
}

interface JwtPayload {
  id: string;
  role: string;
}

export default function PickupHistory() {
  const [scraps, setScraps] = useState<Scrap[]>([]);
  const [loading, setLoading] = useState(true);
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

    const id = getDriverId();
    if (id) {
      loadPickupHistory(id);
    } else {
      setLoading(false);
      toast.error('You must be logged in as a pickup truck driver');
    }
  }, []);

  const loadPickupHistory = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:3000/api/pickup/history/${id}`);
      if (!response.ok) throw new Error('Failed to load pickup history');
      const data = await response.json();
      setScraps(data);
    } catch (error) {
      toast.error('Failed to load pickup history');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Pickup History</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scraps.map((scrap) => (
          <div key={scrap._id} className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{scrap.name}</h2>
                <p className="text-sm text-gray-500">{scrap.category}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                scrap.status === 'delivered' ? 'bg-green-100 text-green-800' :
                scrap.status === 'collected' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {scrap.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-gray-500">Quantity</p>
                <p className="text-lg font-semibold text-gray-900">{scrap.quantity}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-gray-500">Weight</p>
                <p className="text-lg font-semibold text-gray-900">{scrap.weight} kg</p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-gray-500 mb-1">Description</p>
              <p className="text-gray-700">{scrap.description}</p>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-gray-500 mb-2">QR Code</p>
              <div className="flex justify-center">
                <QRCodeSVG 
                  value={scrap.trackingId} 
                  size={120}
                  level="H"
                  includeMargin={true}
                  className="rounded-lg shadow-md"
                />
              </div>
            </div>

            <div className="mb-4">
              <p className="text-sm font-medium text-gray-500 mb-1">Collection Details</p>
              <div className="space-y-2">
                {scrap.trackingStages
                  .filter(stage => stage.stage === 'collected')
                  .map((stage, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-700">
                        Collected on: {new Date(stage.timestamp).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-700">Location: {stage.location}</p>
                      <p className="text-sm text-gray-700">Notes: {stage.notes}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {scraps.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No pickup history found</p>
        </div>
      )}
    </div>
  );
} 