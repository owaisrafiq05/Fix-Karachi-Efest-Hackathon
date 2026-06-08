import React from 'react';

interface Driver {
  id: string;
  name: string;
  vehicleNumber: string;
  phone: string;
  status: string;
}

interface DriverSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDriver: (driverId: string) => void;
  drivers: Driver[];
}

const DriverSelectionModal: React.FC<DriverSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelectDriver,
  drivers
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Select Driver</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {drivers.map((driver) => (
            <div
              key={driver.id}
              className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
              onClick={() => onSelectDriver(driver.id)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{driver.name}</h3>
                  <p className="text-sm text-gray-600">Vehicle: {driver.vehicleNumber}</p>
                  <p className="text-sm text-gray-600">Phone: {driver.phone}</p>
                </div>
                <span className={`px-2 py-1 rounded text-sm ${
                  driver.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {driver.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DriverSelectionModal; 