import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ScrapTimeline } from '../components/scrap/ScrapTimeline';
import PickupModal from '../components/pickup/PickupModal';
import DriverSelectionModal from '../components/pickup/DriverSelectionModal';

interface Driver {
  _id: string;
  id: string;
  name: string;
  vehicleNumber: string;
  phone: string;
  status: string;
}

interface Scrap {
  _id: string;
  name: string;
  description: string;
  quantity: number;
  weight: number;
  category: string;
  images: string[];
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

const PickupTruck: React.FC = () => {
  const [scheduledPickups, setScheduledPickups] = useState<Scrap[]>([]);
  const [pickupHistory, setPickupHistory] = useState<Scrap[]>([]);
  const [selectedScrap, setSelectedScrap] = useState<Scrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'scheduled' | 'history'>('scheduled');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);

  useEffect(() => {
    loadDrivers();
  }, []);

  useEffect(() => {
    if (selectedDriver) {
      loadPickups();
    }
  }, [activeTab, selectedDriver]);

  const loadDrivers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/drivers');
      if (!response.ok) {
        throw new Error('Failed to load drivers');
      }
      const data = await response.json();
      setDrivers(data);
    } catch (error) {
      toast.error('Failed to load drivers');
    }
  };

  const loadPickups = async () => {
    if (!selectedDriver) return;

    try {
      setLoading(true);
      const endpoint = activeTab === 'scheduled' 
        ? `http://localhost:5000/api/pickup/scheduled/${selectedDriver.id}`
        : `http://localhost:5000/api/pickup/history/${selectedDriver.id}`;
      
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error('Failed to load pickups');
      }
      
      const data = await response.json();
      if (activeTab === 'scheduled') {
        setScheduledPickups(data);
      } else {
        setPickupHistory(data);
      }
    } catch (error) {
      toast.error('Failed to load pickups');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (trackingId: string, newStatus: string) => {
    if (!selectedDriver) return;

    try {
      const response = await fetch(`http://localhost:5000/api/pickup/${trackingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          driverId: selectedDriver.id,
          notes: `Status updated to ${newStatus}`,
          location: 'Current Location', // In a real app, this would come from GPS
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      toast.success(`Status updated to ${newStatus}`);
      loadPickups();
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDriverSelect = (driverId: string) => {
    const driver = drivers.find(d => d.id === driverId);
    if (driver) {
      setSelectedDriver(driver);
      setIsDriverModalOpen(false);
    }
  };

  if (!selectedDriver) {
    return (
      <DriverSelectionModal
        isOpen={isDriverModalOpen}
        onClose={() => setIsDriverModalOpen(false)}
        onSelectDriver={handleDriverSelect}
        drivers={drivers}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Pickup Truck Dashboard</h1>
          <p className="text-gray-600">
            Driver: {selectedDriver.name} ({selectedDriver.vehicleNumber})
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => setIsDriverModalOpen(true)}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
          >
            Change Driver
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
          >
            Open Pickup Modal
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex border-b">
          <button
            className={`px-4 py-2 ${activeTab === 'scheduled' ? 'border-b-2 border-blue-500' : ''}`}
            onClick={() => setActiveTab('scheduled')}
          >
            Scheduled Pickups
          </button>
          <button
            className={`px-4 py-2 ${activeTab === 'history' ? 'border-b-2 border-blue-500' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            Pickup History
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-4">
            {(activeTab === 'scheduled' ? scheduledPickups : pickupHistory).map((scrap) => (
              <div
                key={scrap._id}
                className="border rounded-lg p-4 hover:shadow-md cursor-pointer"
                onClick={() => setSelectedScrap(scrap)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{scrap.name}</h3>
                    <p className="text-gray-600">{scrap.trackingId}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(scrap.trackingStages[0].timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {activeTab === 'scheduled' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusUpdate(scrap.trackingId, 'collected');
                        }}
                        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                      >
                        Collect
                      </button>
                    )}
                    {activeTab === 'history' && scrap.status === 'collected' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusUpdate(scrap.trackingId, 'delivered');
                        }}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                      >
                        Deliver
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {selectedScrap && (
            <div className="border rounded-lg p-4">
              <ScrapTimeline scrap={selectedScrap} />
            </div>
          )}
        </div>
      )}

      <PickupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onStatusUpdate={handleStatusUpdate}
        selectedDriver={selectedDriver}
      />
    </div>
  );
};

export default PickupTruck; 