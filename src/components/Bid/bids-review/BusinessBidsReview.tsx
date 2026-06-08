import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";
import 'react-toastify/dist/ReactToastify.css';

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
  bids: Bid[];
  bidCount: number;
  highestBid: number;
}

interface Bid {
  _id: string;
  scrapId: string;
  bidderId: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  amount: number;
  greenCoins: number;
  note: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  updatedAt: string;
}

const statusColor = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const BusinessBidsReview: React.FC = () => {
  const [scraps, setScraps] = useState<Scrap[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [selectedScrap, setSelectedScrap] = useState<Scrap | null>(null);
  const [processingBid, setProcessingBid] = useState<string | null>(null);

  useEffect(() => {
    // Get user ID from JWT token
    const getUserId = () => {
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1];

        if (token) {
          const decoded = jwtDecode<JwtPayload>(token);
          setUserId(decoded.id);
          return decoded.id;
        }
        return "";
      } catch (error) {
        console.error("Error decoding token:", error);
        setError("Authentication error. Please log in again.");
        return "";
      }
    };

    const id = getUserId();
    if (id) {
      fetchUserScrapsWithBids(id);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserScrapsWithBids = async (id: string) => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:3000/api/bidding/user/${id}/scraps`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch scraps");
      }

      const data = await response.json();
      setScraps(data);
    } catch (error) {
      console.error("Error fetching scraps:", error);
      setError("Failed to load scraps. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleViewBids = (scrap: Scrap) => {
    setSelectedScrap(scrap);
  };

  const handleAcceptBid = async (bidId: string) => {
    try {
      setProcessingBid(bidId);
      
      const response = await fetch(
        `http://localhost:3000/api/bidding/accept-bid/${bidId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to accept bid");
      }

      const data = await response.json();
      
      // Close the modal
      setSelectedScrap(null);
      
      // Show success message
      toast.success(
        `Bid accepted successfully! You received ${data.greenCoins} green coins.`,
        {
          position: "bottom-right",
          autoClose: 3000,
        }
      );
      
      // Refresh scraps list
      fetchUserScrapsWithBids(userId);
    } catch (error) {
      console.error("Error accepting bid:", error);
      toast.error("Failed to accept bid. Please try again.", {
        position: "bottom-right",
      });
    } finally {
      setProcessingBid(null);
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
    <div className="bg-white rounded-2xl shadow-md p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold text-green-700 mb-6">Your Scraps and Bids</h2>

      {scraps.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-500">You don't have any scraps yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-green-200 rounded-xl overflow-hidden text-sm">
            <thead className="bg-green-100 text-green-900">
              <tr>
                <th className="px-4 py-2 text-left">Scrap Name</th>
                <th className="px-4 py-2 text-left">Category</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Weight</th>
                <th className="px-4 py-2 text-left">Bids</th>
                <th className="px-4 py-2 text-left">Highest Bid</th>
                <th className="px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {scraps.map((scrap) => (
                <tr
                  key={scrap._id}
                  className={`border-b border-green-100 hover:bg-green-50 transition`}
                >
                  <td className="px-4 py-3 font-medium">{scrap.name}</td>
                  <td className="px-4 py-3">{scrap.category}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        scrap.status === "collected"
                          ? "bg-blue-100 text-blue-800"
                          : scrap.status === "delivered"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {scrap.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3">{scrap.weight} kg</td>
                  <td className="px-4 py-3">{scrap.bidCount || 0}</td>
                  <td className="px-4 py-3">
                    {scrap.highestBid ? `₹${scrap.highestBid.toLocaleString()}` : "-"}
                  </td>
                  <td className="px-4 py-3">
                    {scrap.status === "collected" && scrap.bidCount > 0 ? (
                      <button
                        className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded-md text-xs"
                        onClick={() => handleViewBids(scrap)}
                      >
                        View Bids
                      </button>
                    ) : scrap.status === "delivered" ? (
                      <span className="text-green-700 text-xs">Sold</span>
                    ) : (
                      <span className="text-gray-400 text-xs">No bids yet</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Bids Modal */}
      {selectedScrap && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">
                Bids for {selectedScrap.name}
              </h3>
              <button
                onClick={() => setSelectedScrap(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-medium">{selectedScrap.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Weight</p>
                  <p className="font-medium">{selectedScrap.weight} kg</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Quantity</p>
                  <p className="font-medium">{selectedScrap.quantity}</p>
                </div>
              </div>
            </div>

            {selectedScrap.bids.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-lg">
                <p className="text-gray-500">No bids available for this scrap.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-xl overflow-hidden text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 text-left">Collection Center</th>
                      <th className="px-4 py-2 text-left">Amount (₹)</th>
                      <th className="px-4 py-2 text-left">Green Coins</th>
                      <th className="px-4 py-2 text-left">Note</th>
                      <th className="px-4 py-2 text-left">Date</th>
                      <th className="px-4 py-2 text-left">Status</th>
                      <th className="px-4 py-2 text-left">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedScrap.bids
                      .sort((a, b) => b.amount - a.amount)
                      .map((bid) => (
                        <tr
                          key={bid._id}
                          className={`border-b border-gray-100 ${
                            bid.status === "accepted" ? "bg-green-50" : ""
                          }`}
                        >
                          <td className="px-4 py-3 font-medium">
                            {bid.bidderId.name}
                          </td>
                          <td className="px-4 py-3">
                            ₹{bid.amount.toLocaleString()}
                          </td>
                          <td className="px-4 py-3">{bid.greenCoins}</td>
                          <td className="px-4 py-3">
                            {bid.note ? bid.note : "-"}
                          </td>
                          <td className="px-4 py-3">
                            {new Date(bid.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                statusColor[bid.status]
                              }`}
                            >
                              {bid.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {bid.status === "pending" ? (
                              <button
                                className={`text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded-md text-xs ${
                                  processingBid === bid._id ? "opacity-50" : ""
                                }`}
                                onClick={() => handleAcceptBid(bid._id)}
                                disabled={processingBid === bid._id}
                              >
                                {processingBid === bid._id
                                  ? "Processing..."
                                  : "Accept"}
                              </button>
                            ) : bid.status === "accepted" ? (
                              <span className="text-green-700 font-semibold text-xs">
                                ✓ Accepted
                              </span>
                            ) : (
                              <span className="text-red-400 text-xs">
                                Rejected
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessBidsReview;
