import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface TrackingStage {
  stage: string;
  timestamp: string;
  notes: string;
  location: string;
  handledBy: string;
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
  trackingStages: TrackingStage[];
}

interface ScrapTimelineProps {
  scrap: Scrap;
}

const stageLabels = {
  generated: 'Generated',
  scheduled: 'Scheduled for Collection',
  collected: 'Collected',
  weighed: 'Weighed & Categorized',
  transferred: 'Transferred to Collection Center',
  quality_check: 'Quality Check & Sorting',
  blockchain_logged: 'Blockchain Logging',
  dispatched: 'Dispatched to Recycling Center',
  processed: 'Recycled / Processed',
  stored: 'Recovered Materials Stored',
  sold: 'Sold to Manufacturers',
  emission_logged: 'Emission / Impact Logging',
  rewards_generated: 'Reports / Rewards Generated'
};

const stageIcons = {
  generated: '📝',
  scheduled: '📅',
  collected: '🚚',
  weighed: '⚖️',
  transferred: '🔄',
  quality_check: '🔍',
  blockchain_logged: '⛓️',
  dispatched: '📦',
  processed: '♻️',
  stored: '🏭',
  sold: '💰',
  emission_logged: '🌱',
  rewards_generated: '🏆'
};

const stageColors = {
  generated: 'bg-blue-50 text-blue-700',
  scheduled: 'bg-purple-50 text-purple-700',
  collected: 'bg-green-50 text-green-700',
  weighed: 'bg-yellow-50 text-yellow-700',
  transferred: 'bg-indigo-50 text-indigo-700',
  quality_check: 'bg-pink-50 text-pink-700',
  blockchain_logged: 'bg-gray-50 text-gray-700',
  dispatched: 'bg-red-50 text-red-700',
  processed: 'bg-teal-50 text-teal-700',
  stored: 'bg-orange-50 text-orange-700',
  sold: 'bg-emerald-50 text-emerald-700',
  emission_logged: 'bg-cyan-50 text-cyan-700',
  rewards_generated: 'bg-amber-50 text-amber-700'
};

export default function ScrapTimeline({ scrap }: ScrapTimelineProps) {
  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Scrap Details */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-gray-100">
          <div className="border-b border-gray-100 px-6 py-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">{scrap.name}</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                scrap.status === 'delivered' ? 'bg-green-50 text-green-700' :
                scrap.status === 'pending' ? 'bg-yellow-50 text-yellow-700' :
                'bg-blue-50 text-blue-700'
              }`}>
                {scrap.status.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-xs uppercase tracking-wider font-medium text-gray-500 mb-1">Category</p>
                <p className="text-sm font-medium text-gray-900">{scrap.category}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-xs uppercase tracking-wider font-medium text-gray-500 mb-1">Quantity</p>
                <p className="text-sm font-medium text-gray-900">{scrap.quantity}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-xs uppercase tracking-wider font-medium text-gray-500 mb-1">Weight</p>
                <p className="text-sm font-medium text-gray-900">{scrap.weight} kg</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-xs uppercase tracking-wider font-medium text-gray-500 mb-1">Tracking ID</p>
                <p className="text-sm font-medium text-gray-900">{scrap.trackingId}</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-xs uppercase tracking-wider font-medium text-gray-500 mb-2">Description</p>
              <p className="text-sm text-gray-700">{scrap.description}</p>
            </div>

            <div className="mb-6">
              <p className="text-xs uppercase tracking-wider font-medium text-gray-500 mb-3">QR Code</p>
              <div className="flex justify-center bg-white p-4 rounded-md border border-gray-100">
                <QRCodeSVG 
                  value={scrap.trackingId} 
                  size={120}
                  level="H"
                  includeMargin={true}
                />
              </div>
            </div>

            {scrap.images.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wider font-medium text-gray-500 mb-3">Images</p>
                <div className="grid grid-cols-3 gap-3">
                  {scrap.images.map((image, index) => (
                    <div key={index} className="border border-gray-100 rounded-md overflow-hidden">
                      <img
                        src={image}
                        alt={`Scrap ${index + 1}`}
                        className="w-full h-24 object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-gray-100">
          <div className="border-b border-gray-100 px-6 py-4">
            <h2 className="text-xl font-semibold text-gray-900">Tracking Timeline</h2>
          </div>
          
          <div className="p-6 relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-6 bottom-0 w-px bg-gray-200"></div>

            {scrap.trackingStages.map((stage, index) => (
              <div key={index} className="relative pl-12 mb-6 last:mb-0">
                {/* Timeline dot */}
                <div className={`absolute left-3 top-1 w-6 h-6 rounded-full ${
                  stageColors[stage.stage as keyof typeof stageColors].split(' ')[0]
                } border border-white flex items-center justify-center text-base`}>
                  {stageIcons[stage.stage as keyof typeof stageIcons]}
                </div>

                <div className="bg-gray-50 rounded-md p-4 border border-gray-100">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className={`text-sm font-semibold ${
                        stageColors[stage.stage as keyof typeof stageColors].split(' ')[1]
                      }`}>
                        {stageLabels[stage.stage as keyof typeof stageLabels]}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(stage.timestamp).toLocaleString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-indigo-50 text-indigo-700">
                      {stage.handledBy}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{stage.notes}</p>
                  <div className="flex items-center text-xs text-gray-500">
                    <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {stage.location}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}