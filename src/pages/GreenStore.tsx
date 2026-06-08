import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import PageMeta from '../components/common/PageMeta';
import Button from '../components/ui/button/Button';
import { FaDollarSign, FaCommentAlt } from 'react-icons/fa';
import Badge from '../components/ui/badge/Badge';
import { toast } from 'sonner';

interface StoreItem {
  id: number;
  name: string;
  image: string;
  points: number;
  discount: string;
  stock: number;
}

export default function GreenStore() {
  const { user, setUser } = useAuth();
  const [storeItems, setStoreItems] = useState<StoreItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [greenPoints, setGreenPoints] = useState(0);

  useEffect(() => {
    if (user?._id) {
      loadStoreItems();
      loadGreenPoints();
    }
  }, [user?._id]);

  const loadGreenPoints = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/wallet/${user?._id}`);
      if (!response.ok) throw new Error('Failed to load green points');
      const data = await response.json();
      setGreenPoints(data.greencoins || 0);
      
      // Update user context
      if (user) {
        const updatedUser = {
          ...user,
          greencoins: data.greencoins || 0
        };
        setUser(updatedUser);
        localStorage.setItem('userData', JSON.stringify(updatedUser));
      }
    } catch (error) {
      toast.error('Failed to load green points');
    }
  };

  const loadStoreItems = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/wallet/store/items');
      if (!response.ok) throw new Error('Failed to load store items');
      const data = await response.json();
      setStoreItems(data);
    } catch (error) {
      toast.error('Failed to load store items');
    }
  };

  const handleRedeem = async (itemId: number) => {
    if (!user) {
      toast.error('Please login to redeem items');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/wallet/store/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user._id,
          itemId
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      const data = await response.json();
      
      // Update green points
      setGreenPoints(data.remainingPoints);
      
      // Update user context
      if (user) {
        const updatedUser = {
          ...user,
          greencoins: data.remainingPoints
        };
        setUser(updatedUser);
        localStorage.setItem('userData', JSON.stringify(updatedUser));
      }

      toast.success('Item redeemed successfully!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to redeem item');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Green Store | Kabari Wala"
        description="Redeem your green points for eco-friendly products"
      />

      <div className="p-6">
        {/* Header */}
        <div className="mb-6 bg-gradient-to-r from-green-600 to-green-800 rounded-2xl p-6 text-white">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                Green Store
              </h1>
              <p className="text-green-100">Redeem your green points for eco-friendly products</p>
            </div>
            <div className="mt-4 md:mt-0 bg-white/10 backdrop-blur-sm rounded-lg p-3 flex items-center">
              <FaDollarSign className="w-6 h-6 text-yellow-300 mr-2" />
              <div>
                <p className="text-xs text-green-100">Your Green Points</p>
                <p className="text-xl font-bold">{greenPoints}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Store Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {storeItems.map((item) => (
            <div key={item.id} className="rounded-xl border border-gray-200 bg-white overflow-hidden dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="h-48 bg-gray-100 dark:bg-gray-800">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="p-4">
                <h4 className="font-medium text-gray-800 dark:text-white/90 mb-2">{item.name}</h4>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <FaDollarSign className="w-5 h-5 text-yellow-500 mr-1" />
                    <span className="text-gray-700 dark:text-gray-300 font-medium">{item.points}</span>
                  </div>
                  <Badge color="success">
                    {item.discount}
                  </Badge>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Stock: {item.stock}
                </div>
                <Button 
                  variant="outline" 
                  className="w-full border-green-600 text-green-600 hover:bg-green-600 hover:text-white dark:border-green-500 dark:text-green-500 dark:hover:bg-green-600"
                  onClick={() => handleRedeem(item.id)}
                  disabled={isLoading || greenPoints < item.points}
                >
                  <FaCommentAlt className="mr-2 h-4 w-4" />
                  {isLoading ? 'Processing...' : 'Redeem'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
} 