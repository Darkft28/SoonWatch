import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useWatchlistStore } from '../../store/watchlistStore';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  onMenuClick?: () => void;
}

const pageTitles: Record<string, string> = {
  '/watchlist': 'Ma Liste',
  '/discover': 'Découvrir',
};

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const { setSearchOpen, isSearchOpen, items } = useWatchlistStore();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !isSearchOpen &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isSearchOpen, setSearchOpen]);

  const getTitle = () => {
    if (location.pathname.startsWith('/folder/')) return 'Dossier';
    return pageTitles[location.pathname] || 'SoonWatch';
  };

  const watchedCount = items.filter((i) => i.watched).length;
  const totalCount = items.length;

  return (
    <header className="h-14 flex items-center justify-between px-3 sm:px-6 bg-[#10101a]/80 backdrop-blur-md border-b border-white/5 shrink-0">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        {/* Hamburger — visible only on mobile */}
        <button
          onClick={onMenuClick}
          className="md:hidden flex items-center justify-center w-11 h-11 rounded-lg text-text-muted hover:text-text-secondary hover:bg-white/5 transition-all shrink-0 touch-manipulation"
          aria-label="Ouvrir le menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>


        <motion.h1
          key={location.pathname}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
          className="text-base font-semibold text-text-primary truncate"
        >
          {getTitle()}
        </motion.h1>

        {location.pathname === '/watchlist' && totalCount > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="hidden sm:flex items-center gap-2 shrink-0"
          >
            <div className="h-4 w-px bg-white/10" />
            <span className="text-xs text-text-muted">
              {watchedCount}/{totalCount} vus
            </span>
            {totalCount > 0 && (
              <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-accent rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(watchedCount / totalCount) * 100}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
            )}
          </motion.div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-2.5 px-2.5 sm:px-3.5 py-2.5 sm:py-2 rounded-xl bg-white/5 hover:bg-white/8 border border-white/6 hover:border-accent/30 text-text-muted hover:text-text-secondary transition-all group touch-manipulation min-h-[44px]"
          aria-label="Rechercher"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-4 h-4 group-hover:text-accent transition-colors shrink-0"
          >
            <circle cx="11" cy="11" r="8" />
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35" />
          </svg>
          <span className="text-sm hidden sm:block">Rechercher films et séries...</span>
          <kbd className="hidden sm:flex items-center gap-0.5 text-[10px] bg-white/5 border border-white/10 rounded px-1.5 py-0.5">
            <span>/</span>
          </kbd>
        </motion.button>

        {/* User menu */}
        {user && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-accent/20 border border-accent/30 text-accent hover:bg-accent/30 transition-all text-sm font-semibold shrink-0 touch-manipulation"
              aria-label="Menu utilisateur"
            >
              {(user.name || user.email)[0].toUpperCase()}
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-56 bg-[#1c1c2e] border border-white/8 rounded-xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-white/6">
                    {user.name && <p className="text-sm font-medium text-text-primary truncate">{user.name}</p>}
                    <p className="text-xs text-text-muted truncate">{user.email}</p>
                  </div>
                  <div className="p-1.5">
                    <button
                      onClick={() => { setMenuOpen(false); logout(); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                      </svg>
                      Se déconnecter
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </header>
  );
}
