import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import SearchModal from '../search/SearchModal';
import ItemDetailModal from '../watchlist/ItemDetailModal';
import { AppDndContext } from '../dnd/AppDndContext';
import { useWatchlistStore } from '../../store/watchlistStore';
import { useQuery } from '@tanstack/react-query';
import { watchlistApi } from '../../api/watchlist';
import { foldersApi } from '../../api/folders';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { setItems, setFolders, isSearchOpen, activeItemDetail, activeTMDBDetail, setSearchOpen } = useWatchlistStore();
  const location = useLocation();

  // Close drawer on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const { data: watchlistData } = useQuery({
    queryKey: ['watchlist'],
    queryFn: watchlistApi.getAll,
  });

  const { data: foldersData } = useQuery({
    queryKey: ['folders'],
    queryFn: foldersApi.getAll,
  });

  useEffect(() => {
    if (watchlistData) setItems(watchlistData);
  }, [watchlistData, setItems]);

  useEffect(() => {
    if (foldersData) setFolders(foldersData);
  }, [foldersData, setFolders]);

  return (
    <AppDndContext>
    <div className="flex h-screen bg-[#08080f] overflow-hidden">
      {/* Desktop sidebar — hidden on mobile, collapsible */}
      <motion.div
        className="hidden md:block overflow-hidden shrink-0"
        animate={{ width: sidebarCollapsed ? 56 : 240 }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
      >
        <Sidebar
          collapsed={sidebarCollapsed}
          onCollapseToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </motion.div>

      {/* Mobile sidebar drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 z-50 md:hidden"
            >
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        {/* pb-16 reserves space for the bottom nav on mobile */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden pb-16 md:pb-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-[#10101a]/95 backdrop-blur-xl border-t border-white/8 flex items-stretch"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <NavLink
          to="/watchlist"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold transition-colors min-h-[52px] touch-manipulation ${
              isActive ? 'text-accent' : 'text-text-muted'
            }`
          }
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
          Ma Liste
        </NavLink>

        <NavLink
          to="/discover"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold transition-colors min-h-[52px] touch-manipulation ${
              isActive ? 'text-accent' : 'text-text-muted'
            }`
          }
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 shrink-0">
            <circle cx="11" cy="11" r="8" />
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35" />
          </svg>
          Découvrir
        </NavLink>

        <NavLink
          to="/pour-toi"
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold transition-colors min-h-[52px] touch-manipulation ${
              isActive ? 'text-accent' : 'text-text-muted'
            }`
          }
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 shrink-0">
            <rect x="4" y="6" width="14" height="10" rx="2" />
            <path strokeLinecap="round" d="M7 19h10" opacity="0.5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 10l2 2 4-4" />
          </svg>
          Pour toi
        </NavLink>

        <button
          onClick={() => setSearchOpen(true)}
          className="flex-1 flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold text-text-muted active:text-accent transition-colors min-h-[52px] touch-manipulation"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Ajouter
        </button>

        <button
          onClick={() => setSidebarOpen(true)}
          className="flex-1 flex flex-col items-center justify-center py-3 gap-1 text-[10px] font-semibold text-text-muted active:text-accent transition-colors min-h-[52px] touch-manipulation"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
          </svg>
          Dossiers
        </button>
      </nav>

      {isSearchOpen && <SearchModal />}
      {(activeItemDetail || activeTMDBDetail) && <ItemDetailModal />}
    </div>
    </AppDndContext>
  );
}
