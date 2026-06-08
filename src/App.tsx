import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import NotFound from "./pages/OtherPage/NotFound";
import UserProfiles from "./pages/UserProfiles";
import RecyclerBidding from "./components/Bid/recycle/recycler-bidding";
import BusinessBidsReview from "./components/Bid/bids-review/BusinessBidsReview";
import Calendar from "./pages/Calendar";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import MapStakeholders from "./pages/MapStakeholders/MapStakeholders";
import CreateScrap from "./pages/CreateScrap";
import Wallet from "./pages/Wallet";
import ScrapList from "./pages/ScrapList";
import ScheduledPickups from './pages/pickup/ScheduledPickups';
import ScanQR from './pages/pickup/ScanQR';
import PickupHistory from './pages/pickup/PickupHistory';
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Login from "./pages/Login/index";
import Signup from "./pages/Login/Signup";
import GreenStore from "./pages/GreenStore";
import InstitutionDashboard from "./pages/institution/InstitutionDashboard";
import BranchManagement from "./components/institution/BranchManagement";
import BranchLeaderboard from "./components/institution/BranchLeaderboard";
import BulkPickup from './components/institution/BulkPickup';
import GreenPoints from './components/institution/GreenPoints';
import Rewards from './components/institution/Rewards';
import ReportIssue from './pages/civic/ReportIssue';
import PublicDashboard from './pages/civic/PublicDashboard';
import AuthorityDashboard from './pages/civic/AuthorityDashboard';
import CivicAnalytics from './pages/civic/CivicAnalytics';

export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Public civic routes — no login required */}
          <Route path="/public" element={<PublicDashboard />} />
          <Route path="/report" element={<ReportIssue />} />

          <Route path="/login" element={<Login />} />
          <Route path="/signin" element={<Navigate to="/login" replace />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index path="/" element={<Home />} />
              <Route path="/profile" element={<UserProfiles />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/analytics" element={<CivicAnalytics />} />
              <Route path="/ms" element={<MapStakeholders />} />

              <Route element={<ProtectedRoute allowedRoles={['user']} />}>
                <Route path="/create-scrap" element={<CreateScrap />} />
                <Route path="/wallet" element={<Wallet />} />
                <Route path="/timeline" element={<ScrapList />} />
                <Route path="scrap/create" element={<CreateScrap />} />
                <Route path="scrap/list" element={<ScrapList />} />
                <Route path="bids/review" element={<BusinessBidsReview />} />
                <Route path="/green-store" element={<GreenStore />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['collection_center']} />}>
                <Route path="/bidding" element={<RecyclerBidding />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['pickup_truck']} />}>
                <Route path="pickup/scheduled" element={<ScheduledPickups />} />
                <Route path="pickup/scan" element={<ScanQR />} />
                <Route path="pickup/history" element={<PickupHistory />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['authority', 'pickup_truck']} />}>
                <Route path="/authority/dashboard" element={<AuthorityDashboard />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['institution']} />}>
                <Route path="/institution/dashboard" element={<InstitutionDashboard />} />
                <Route path="/institution/branches" element={<BranchManagement />} />
                <Route path="/institution/performance" element={<BranchLeaderboard />} />
                <Route path="/institution/profile" element={<UserProfiles />} />
                <Route path="/institution/bulk-pickup" element={<BulkPickup />} />
                <Route path="/institution/green-points" element={<GreenPoints />} />
                <Route path="/institution/rewards" element={<Rewards />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['collection_center', 'pickup_truck']} />}>
                <Route path="/wallet" element={<Wallet />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
