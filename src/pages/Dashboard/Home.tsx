import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/I18nContext";
import PageMeta from "../../components/common/PageMeta";
import { API_URL } from "../../config/api";
import Button from "../../components/ui/button/Button";
import { 
  FaArrowDown, 
  FaArrowUp, 
  FaBox, 
  FaUsers, 
  FaPlug, 
  FaFolder, 
  FaDollarSign, 
  FaCommentAlt,
  FaUserCircle
} from "react-icons/fa";
import { FaTruck } from "react-icons/fa";
import Badge from "../../components/ui/badge/Badge";
import { Link } from "react-router-dom";
import { toast } from "sonner";

// Mock data for the green store items
const greenStoreItems = [
  {
    id: 1,
    name: "Eco-friendly Water Bottle",
    image: "/images/product/eco-bottle.jpg",
    points: 1500,
    discount: "20% off"
  },
  {
    id: 2,
    name: "Recycled Cotton T-shirt",
    image: "/images/product/eco-tshirt.jpg",
    points: 2000,
    discount: "Free shipping"
  },
  {
    id: 3,
    name: "Organic Food Voucher",
    image: "/images/product/eco-voucher.jpg",
    points: 1200,
    discount: "10% off"
  }
];

// Mock data for recent recycling activities
const recentActivities = [
  {
    id: 1,
    date: "Apr 18, 2024",
    type: "Electronic Waste",
    weight: "3.2 kg",
    points: 320,
    status: "Completed"
  },
  {
    id: 2,
    date: "Apr 12, 2024",
    type: "Plastic Bottles",
    weight: "1.5 kg",
    points: 150,
    status: "Completed"
  },
  {
    id: 3,
    date: "Apr 05, 2024",
    type: "Paper Waste",
    weight: "2.8 kg",
    points: 140,
    status: "Completed"
  }
];

export default function Home() {
  const { user, setUser } = useAuth();
  const { t } = useI18n();
  const [greeting, setGreeting] = useState("Good day");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [greenPoints, setGreenPoints] = useState(0);
  const [civicStats, setCivicStats] = useState({ open: 0, resolved: 0, emergency: 0 });

  // Set greeting based on time of day
  useEffect(() => {
    const hours = currentTime.getHours();
    if (hours < 12) {
      setGreeting("Good morning");
    } else if (hours < 17) {
      setGreeting("Good afternoon");
    } else {
      setGreeting("Good evening");
    }
  }, [currentTime]);

  // Set the current time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/civic/public`)
      .then((r) => r.json())
      .then((d) => setCivicStats({ open: d.stats?.open || 0, resolved: d.stats?.resolved || 0, emergency: d.stats?.emergency || 0 }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?._id) loadGreenPoints();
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

  // Format date for display
  const formattedDate = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <>
      <PageMeta title={`${t('dashboard')} | Fix Karachi`} description={t('tagline')} />

      <div className="mb-6 bg-gradient-to-r from-green-600 to-green-800 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {greeting}, {user?.name?.split(' ')[0] || 'Citizen'}!
            </h1>
            <p className="text-green-100">{t('welcome')} — {formattedDate}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Link to="/report" className="px-4 py-2 bg-white text-green-700 rounded-lg text-sm font-medium hover:bg-green-50">
                + {t('reportIssue')}
              </Link>
              <Link to="/public" className="px-4 py-2 bg-white/20 text-white rounded-lg text-sm font-medium hover:bg-white/30">
                {t('publicDashboard')}
              </Link>
            </div>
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-6 mb-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 p-5">
          <p className="text-sm text-amber-700 dark:text-amber-400">{t('stats.openIssues')}</p>
          <h4 className="text-2xl font-bold text-amber-800 dark:text-amber-300 mt-1">{civicStats.open}</h4>
        </div>
        <div className="rounded-2xl border border-green-200 bg-green-50 dark:bg-green-900/20 p-5">
          <p className="text-sm text-green-700 dark:text-green-400">{t('stats.resolved')}</p>
          <h4 className="text-2xl font-bold text-green-800 dark:text-green-300 mt-1">{civicStats.resolved}</h4>
        </div>
        <div className="rounded-2xl border border-red-200 bg-red-50 dark:bg-red-900/20 p-5">
          <p className="text-sm text-red-700 dark:text-red-400">{t('stats.emergency')}</p>
          <h4 className="text-2xl font-bold text-red-800 dark:text-red-300 mt-1">{civicStats.emergency}</h4>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6 mb-6">
        {/* Green Points Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-xl dark:bg-green-900">
            <FaBox className="text-green-600 size-6 dark:text-green-400" />
          </div>

          <div className="flex items-end justify-between mt-5">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Green Points
              </span>
              <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                {greenPoints}
              </h4>
            </div>
            <Badge color="success">
              <FaArrowUp />
              11.01%
            </Badge>
          </div>
        </div>

        {/* CO2 Offset Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl dark:bg-blue-900">
            <FaPlug className="text-blue-600 size-6 dark:text-blue-400" />
          </div>

          <div className="flex items-end justify-between mt-5">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                CO2 Offset
              </span>
              <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                28.5 kg
              </h4>
            </div>
            <Badge color="success">
              <FaArrowUp />
              5.8%
            </Badge>
          </div>
        </div>

        {/* E-Waste Recycled Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex items-center justify-center w-12 h-12 bg-amber-100 rounded-xl dark:bg-amber-900">
            <FaFolder className="text-amber-600 size-6 dark:text-amber-400" />
          </div>

          <div className="flex items-end justify-between mt-5">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                E-Waste Recycled
              </span>
              <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                7.5 kg
              </h4>
            </div>
            <Badge color="success">
              <FaArrowUp />
              12.3%
            </Badge>
          </div>
        </div>

        {/* Wallet Balance Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
          <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-xl dark:bg-purple-900">
            <FaDollarSign className="text-purple-600 size-6 dark:text-purple-400" />
          </div>

          <div className="flex items-end justify-between mt-5">
            <div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Wallet Balance
              </span>
              <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
                PKR {user?.walletBalance || 0}
              </h4>
            </div>
            <Badge color="info">
              <FaArrowUp />
              2.4%
            </Badge>
          </div>
        </div>
      </div>

      {/* Schedule Pickup CTA */}
      <div className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-gray-200 bg-gradient-to-r from-green-50 to-blue-50 p-6 dark:border-gray-800 dark:bg-gradient-to-r dark:from-green-900/30 dark:to-blue-900/30">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0 md:mr-6">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-2">
                Schedule an E-Waste Pickup
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Our pickup team will collect your e-waste directly from your doorstep
              </p>
              <Button variant="primary" className="bg-green-600 hover:bg-green-700">
                <FaTruck className="mr-2 h-5 w-5" />
                Schedule Now
              </Button>
            </div>
            <div className="w-32 h-32 flex-shrink-0">
              <img
                src="/images/illustrations/recycling-truck.svg"
                alt="Pickup Truck"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* Refer & Earn Section */}
        <div className="rounded-2xl border border-gray-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6 dark:border-gray-800 dark:bg-gradient-to-r dark:from-amber-900/30 dark:to-orange-900/30">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0 md:mr-6">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-2">
                Refer & Earn Green Coins
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Get 500 green coins for each friend who signs up using your link
              </p>
              <Button variant="primary" className="bg-amber-600 hover:bg-amber-700 text-white">
                <FaUsers className="mr-2 h-5 w-5" />
                Invite Friends
              </Button>
            </div>
            <div className="w-32 h-32 flex-shrink-0">
              <img
                src="/images/illustrations/refer-earn.svg"
                alt="Refer and Earn"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Green Store Preview */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
            Green Store
          </h3>
          <Link to="/green-store" className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 text-sm font-medium">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {greenStoreItems.map((item) => (
            <div key={item.id} className="rounded-xl border border-gray-200 bg-white overflow-hidden dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="h-40 bg-gray-100 dark:bg-gray-800">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="p-4">
                <h4 className="font-medium text-gray-800 dark:text-white/90 mb-2">{item.name}</h4>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FaDollarSign className="w-5 h-5 text-yellow-500 mr-1" />
                    <span className="text-gray-700 dark:text-gray-300 font-medium">{item.points}</span>
                  </div>
                  <Badge color="success">
                    {item.discount}
                  </Badge>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full mt-3 border-green-600 text-green-600 hover:bg-green-600 hover:text-white dark:border-green-500 dark:text-green-500 dark:hover:bg-green-600"
                >
                  <FaCommentAlt className="mr-2 h-4 w-4" />
                  Redeem
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Recycling Activities */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
            Recent Recycling Activities
          </h3>
          <Link to="/timeline" className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 text-sm font-medium">
            View All
          </Link>
        </div>
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Date
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Type
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Weight
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Points Earned
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentActivities.map((activity) => (
                  <tr key={activity.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                      {activity.date}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90 font-medium">
                      {activity.type}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                      {activity.weight}
                    </td>
                    <td className="py-4 px-4 text-sm font-medium">
                      <div className="flex items-center">
                        <FaDollarSign className="w-4 h-4 text-yellow-500 mr-1" />
                        <span className="text-gray-800 dark:text-white/90">{activity.points}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm">
                      <Badge color="success">
                        {activity.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
