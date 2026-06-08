import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import ScrapTimeline from '../components/scrap/ScrapTimeline';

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
  trackingStages: any[];
}

export default function ScrapList() {
  const [scraps, setScraps] = useState<Scrap[]>([]);
  const [selectedScrap, setSelectedScrap] = useState<Scrap | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadScraps();
  }, []);

  const loadScraps = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/scraps/user/65f1a2b3c4d5e6f7a8b9c0d1');
      if (!response.ok) throw new Error('Failed to load scraps');
      const data = await response.json();
      setScraps(data);
    } catch (error) {
      toast.error('Failed to load scraps');
    }
  };

  return (
    <div className="p-6">
      {selectedScrap ? (
        <div>
          <button
            onClick={() => setSelectedScrap(null)}
            className="mb-4 text-indigo-600 hover:text-indigo-900"
          >
            ← Back to List
          </button>
          <ScrapTimeline scrap={selectedScrap} />
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6">Your Scraps</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tracking ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {scraps.map((scrap) => (
                    <tr key={scrap._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{scrap.name}</div>
                        <div className="text-sm text-gray-500">{scrap.description}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {scrap.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          scrap.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          scrap.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {scrap.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {scrap.trackingId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setSelectedScrap(scrap)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          View Timeline
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 