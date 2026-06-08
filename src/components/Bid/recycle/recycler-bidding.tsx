import React, { useState, useEffect } from "react";
import { toast } from 'react-hot-toast';
import { jwtDecode } from 'jwt-decode';

interface JwtPayload {
  id: string;
  role: string;
}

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
  trackingId: string;
  status: string;
  trackingStages: TrackingStage[];
  userBid?: Bid | null;
}

interface Bid {
  _id?: string;
  scrapId: string;
  bidderId: string;
  amount: number;
  greenCoins: number;
  note: string;
  status: "pending" | "accepted" | "rejected";
}

const statusColor = {
  pending: "text-yellow-600 bg-yellow-100",
  accepted: "text-green-700 bg-green-100",
  rejected: "text-red-700 bg-red-100",
};

const RecyclerBidding: React.FC = () => {
  const [scraps, setScraps] = useState<Scrap[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  
  // Bid form state
  const [selectedScrap, setSelectedScrap] = useState<Scrap | null>(null);
  const [bidAmount, setBidAmount] = useState<string>('');
  const [greenCoins, setGreenCoins] = useState<string>('');
  const [bidNote, setBidNote] = useState<string>('');
  const [showBidModal, setShowBidModal] = useState(false);

  useEffect(() => {
    // Get user ID from JWT token
    const getUserId = () => {
      try {
        const token = document.cookie.split('; ')
          .find(row => row.startsWith('token='))
          ?.split('=')[1];

        if (token) {
          const decoded = jwtDecode<JwtPayload>(token);
          setUserId(decoded.id);
          return decoded.id;
        }
        return '';
      } catch (error) {
        console.error('Error decoding token:', error);
        setError('Authentication error. Please log in again.');
        return '';
      }
    };

    const id = getUserId();
    if (id) {
      fetchCollectedScraps(id);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchCollectedScraps = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:3000/api/bidding/scraps?userId=${id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch scraps');
      }
      
      const data = await response.json();
      setScraps(data);
    } catch (error) {
      console.error('Error fetching scraps:', error);
      setError('Failed to load scraps. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleBidClick = (scrap: Scrap) => {
    setSelectedScrap(scrap);
    
    // Pre-fill form if user already has a bid
    if (scrap.userBid) {
      setBidAmount(scrap.userBid.amount.toString());
      setGreenCoins(scrap.userBid.greenCoins.toString());
      setBidNote(scrap.userBid.note || '');
    } else {
      // Suggest a default bid based on weight
      const suggestedAmount = Math.round(scrap.weight * 300); // 300 Rs per kg as example
      const suggestedGreenCoins = Math.round(suggestedAmount * 0.1); // 10% of amount as green coins
      
      setBidAmount(suggestedAmount.toString());
      setGreenCoins(suggestedGreenCoins.toString());
      setBidNote('');
    }
    
    setShowBidModal(true);
  };

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedScrap || !bidAmount || !greenCoins) {
      toast.error('Please provide all required information');
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/api/bidding/place-bid', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          scrapId: selectedScrap._id,
          bidderId: userId,
          amount: parseInt(bidAmount),
          greenCoins: parseInt(greenCoins),
          note: bidNote,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit bid');
      }

      // Close modal and refresh scraps
      setShowBidModal(false);
      toast.success('Bid submitted successfully!');
      fetchCollectedScraps(userId);
    } catch (error) {
      console.error('Error submitting bid:', error);
      toast.error('Failed to submit bid. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-4 rounded-lg">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 max-w-5xl mx-auto">
      <h2 className="text-2xl font-semibold text-green-700 mb-6">Collected Scraps for Bidding</h2>

      {scraps.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-500">No collected scraps available for bidding at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scraps.map((scrap) => (
            <div 
              key={scrap._id} 
              className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-lg text-gray-800">{scrap.name}</h3>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                    {scrap.category}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{scrap.description}</p>
                
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-gray-50 p-2 rounded">
                    <p className="text-xs text-gray-500">Quantity</p>
                    <p className="font-medium">{scrap.quantity}</p>
                  </div>
                  <div className="bg-gray-50 p-2 rounded">
                    <p className="text-xs text-gray-500">Weight</p>
                    <p className="font-medium">{scrap.weight} kg</p>
                  </div>
                </div>
                
                {scrap.userBid ? (
                  <div className="mb-4 p-2 border border-green-100 rounded bg-green-50">
                    <p className="text-xs text-gray-600">Your Bid</p>
                    <div className="flex justify-between">
                      <p className="font-medium">₹ {scrap.userBid.amount}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[scrap.userBid.status]}`}>
                        {scrap.userBid.status}
                      </span>
                    </div>
                  </div>
                ) : null}
                
                <div className="mt-4">
                  <button
                    onClick={() => handleBidClick(scrap)}
                    className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    {scrap.userBid ? 'Update Bid' : 'Place Bid'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bid Modal */}
      {showBidModal && selectedScrap && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              {selectedScrap.userBid ? 'Update Bid' : 'Place Bid'} for {selectedScrap.name}
            </h3>
            
            <form onSubmit={handleSubmitBid}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bid Amount (₹)
                </label>
                <input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder="e.g., 5000"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Green Coins
                </label>
                <input
                  type="number"
                  value={greenCoins}
                  onChange={(e) => setGreenCoins(e.target.value)}
                  placeholder="e.g., 500"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Note (Optional)
                </label>
                <textarea
                  value={bidNote}
                  onChange={(e) => setBidNote(e.target.value)}
                  placeholder="Add any additional information..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                  rows={3}
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowBidModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Submit Bid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecyclerBidding;
