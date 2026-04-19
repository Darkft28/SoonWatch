import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import WatchlistPage from './pages/WatchlistPage';
import DiscoverPage from './pages/DiscoverPage';
import FolderPage from './pages/FolderPage';
import PourToiPage from './pages/ScrollPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LandingPage from './pages/LandingPage';
import ProtectedRoute from './components/auth/ProtectedRoute';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#08080f]">
        <div className="w-8 h-8 rounded-full border-2 border-[#7c5cfc] border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public routes — redirect to watchlist when already authenticated */}
      <Route path="/" element={user ? <Navigate to="/watchlist" replace /> : <LandingPage />} />
      <Route path="/login" element={user ? <Navigate to="/watchlist" replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/watchlist" replace /> : <RegisterPage />} />

      {/* Protected layout — all authenticated pages */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="watchlist" element={<WatchlistPage />} />
        <Route path="discover" element={<DiscoverPage />} />
        <Route path="pour-toi" element={<PourToiPage />} />
        <Route path="folder/:folderId" element={<FolderPage />} />
      </Route>
    </Routes>
  );
}
