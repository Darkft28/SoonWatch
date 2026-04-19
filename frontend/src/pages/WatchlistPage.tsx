import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWatchlistStore } from '../store/watchlistStore';
import WatchlistGrid from '../components/watchlist/WatchlistGrid';
import FilterBar from '../components/watchlist/FilterBar';
import CreateFolderModal from '../components/watchlist/CreateFolderModal';

export default function WatchlistPage() {
  const { folders, getFilteredItems, filters, setFilters } = useWatchlistStore();
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const filteredItems = getFilteredItems();

  const rootItems = filteredItems.filter((item) => !item.folderId);

  const allItems = getFilteredItems();
  const watchedCount = allItems.filter((i) => i.watched).length;

  return (
    <div className="h-full flex flex-col">
      <FilterBar />

      <div className="flex-1 overflow-y-auto">
        <div className="px-3 sm:px-6 pt-5 pb-6">
          {allItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 sm:gap-4 mb-5 flex-wrap"
            >
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-text-muted">
                <span className="font-semibold text-text-secondary">{allItems.length}</span>
                {allItems.length === 1 ? 'titre' : 'titres'}
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-text-muted">
                <span className="w-2 h-2 rounded-full bg-[#22c55e] shrink-0" />
                <span className="font-semibold text-text-secondary">{watchedCount}</span>
                vus
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-text-muted">
                <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
                <span className="font-semibold text-text-secondary">{allItems.length - watchedCount}</span>
                à voir
              </div>

              <div className="ml-auto shrink-0">
                <div className="relative">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35" />
                  </svg>
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => setFilters({ search: e.target.value })}
                    placeholder="Filtrer..."
                    className="pl-7 pr-3 py-2 bg-white/5 border border-white/8 focus:border-accent/40 rounded-lg text-xs text-text-primary placeholder:text-text-muted outline-none transition-colors w-24 sm:w-36 min-h-[36px]"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {allItems.length > 0 && (
            <div className="flex items-center gap-3 mb-5">
              <button
                onClick={() => setShowCreateFolder(true)}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/8 border border-white/8 hover:border-accent/30 text-xs font-medium text-text-muted hover:text-accent transition-all w-full sm:w-auto min-h-[40px] touch-manipulation"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-3.5 h-3.5 shrink-0"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 10.5v6m3-3H9m4.06-7.19-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
                </svg>
                Nouveau Dossier
              </button>
            </div>
          )}

          <WatchlistGrid items={rootItems} folders={folders} />

          {allItems.length > 0 && rootItems.length === 0 && folders.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <p className="text-text-muted text-sm">Aucun résultat pour ces filtres</p>
              <button
                onClick={() =>
                  setFilters({ genres: [], mediaType: 'all', watchedStatus: 'all', search: '' })
                }
                className="mt-3 text-xs text-accent hover:text-accent-light transition-colors"
              >
                Effacer les filtres
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showCreateFolder && (
          <CreateFolderModal onClose={() => setShowCreateFolder(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
