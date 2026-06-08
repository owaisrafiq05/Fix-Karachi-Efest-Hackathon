import React, { useState } from 'react';
import Input from '../components/form/input/InputField';
import Button from '../components/ui/button/Button';

interface TimelineEvent {
  status: string;
  timestamp: string;
  location: string;
  notes: string;
}

interface Scrap {
  _id: string;
  imageUrl: string;
  materials: string[];
  status: string;
  timeline: TimelineEvent[];
}

const ScrapTimeline = () => {
  const [scrapId, setScrapId] = useState('');
  const [scrap, setScrap] = useState<Scrap | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchScrap = async () => {
    if (!scrapId) return;

    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/scrap/${scrapId}`);
      const data = await response.json();
      setScrap(data);
    } catch (error) {
      console.error('Error fetching scrap:', error);
      alert('Error fetching scrap. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-medium text-gray-900 mb-6 pb-2 border-b">Scrap Timeline</h1>
      
      <div className="flex items-center space-x-3 mb-10">
        <div className="flex-grow">
          <Input
            value={scrapId}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setScrapId(e.target.value)}
            placeholder="Enter scrap ID"
          />
        </div>
        <Button 
          onClick={fetchScrap} 
          disabled={isLoading}
          className="px-6"
        >
          {isLoading ? 'Loading...' : 'Search'}
        </Button>
      </div>

      {scrap && (
        <div className="space-y-10">
          <div>
            <div className="flex items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900">Scrap Details</h2>
              <div className="ml-4 px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-md">
                {scrap.status}
              </div>
            </div>
            
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Materials</h3>
              <div className="flex flex-wrap gap-2">
                {scrap.materials.map((material, index) => (
                  <span
                    key={index}
                    className="bg-gray-50 text-gray-700 text-sm px-3 py-1 rounded"
                  >
                    {material}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-6">Timeline</h2>
            <div className="relative">
              <div className="absolute top-0 bottom-0 left-3 w-px bg-gray-200"></div>
              
              {scrap.timeline.map((event, index) => (
                <div key={index} className="mb-6 pl-10 relative">
                  <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-white border-2 border-blue-500 flex items-center justify-center">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  </div>
                  
                  <div>
                    <div className="flex items-center mb-1">
                      <h3 className="font-medium text-gray-900">{event.status}</h3>
                      <span className="ml-auto text-sm text-gray-500">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="font-medium">Location:</span> {event.location}
                    </p>
                    
                    {event.notes && (
                      <p className="text-sm text-gray-600 italic">
                        {event.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ScrapTimeline;