import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tmdbApi, getTMDBImageUrl, getMediaTitle, getMediaYear, getMediaType } from '../../api/tmdb';
import { watchlistApi } from '../../api/watchlist';
import { useWatchlistStore } from '../../store/watchlistStore';
import { TMDBSearchResult } from '../../types';
import { showAddedToast } from '../ui/Toast';

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

function getRatingColor(rating: number) {
  if (rating >= 7.5) return 'text-[#22c55e]';
  if (rating >= 5) return 'text-[#f59e0b]';
  return 'text-[#ef4444]';
}

interface SearchResultCardProps {
  item: TMDBSearchResult;
  onAdd: (item: TMDBSearchResult) => void;
  isAdding: boolean;
  isInWatchlist: boolean;
}

function SearchResultCard({ item, onAdd, isAdding, isInWatchlist }: SearchResultCardProps) {
  const [imageError, setImageError] = useState(false);
  const mediaType = getMediaType(item);
  const title = getMediaTitle(item);
  const year = getMediaYear(item);
  const posterUrl = getTMDBImageUrl(item.poster_path, 'w342');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-[#14141f] rounded-xl overflow-hidden border border-white/5 hover:border-accent/30 transition-all cursor-pointer card-glow"
    >
      <div className="poster-ratio relative overflow-hidden bg-[#10101a]">
        {posterUrl && !imageError ? (
          <img
            src={posterUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1c1c2e] to-[#10101a]">
            <span className="text-3xl font-bold text-white/20">{title[0]}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

        {item.vote_average > 0 && (
          <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm rounded-lg px-1.5 py-0.5 text-xs font-semibold">
            <span className={getRatingColor(item.vote_average)}>
              {item.vote_average.toFixed(1)}
            </span>
          </div>
        )}

        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white/60 uppercase tracking-wider">
          {mediaType === 'movie' ? 'Film' : 'Série'}
        </div>

        <div className="absolute bottom-3 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100 sm:translate-y-2 sm:group-hover:translate-y-0 transition-all duration-200 px-3 [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0">
          <button
            onClick={() => !isInWatchlist && onAdd(item)}
            disabled={isAdding || isInWatchlist}
            className={`w-full py-2 rounded-lg text-xs font-semibold transition-all touch-manipulation ${
              isInWatchlist
                ? 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30 cursor-default'
                : isAdding
                ? 'bg-accent/50 text-white/70 cursor-wait'
                : 'bg-accent hover:bg-accent-light text-white shadow-glow-sm'
            }`}
          >
            {isInWatchlist ? '✓ Dans ma liste' : isAdding ? 'Ajout...' : '+ Ajouter'}
          </button>
        </div>
      </div>

      <div className="p-2.5">
        <p className="text-xs font-semibold text-text-primary line-clamp-1">{title}</p>
        <p className="text-[11px] text-text-muted mt-0.5">{year}</p>
      </div>
    </motion.div>
  );
}

export default function SearchModal() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setSearchOpen, isInWatchlist, addItem, setActiveTMDBDetail } = useWatchlistStore();
  const queryClient = useQueryClient();
  const [addingIds, setAddingIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    // Small delay ensures smooth animation before focus
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', handleKey);
    };
  }, [setSearchOpen]);

  const { data, isFetching } = useQuery({
    queryKey: ['tmdb-search', debouncedQuery],
    queryFn: () => tmdbApi.search(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    staleTime: 1000 * 60 * 5,
  });

  const addMutation = useMutation({
    mutationFn: watchlistApi.add,
    onSuccess: (newItem) => {
      addItem(newItem);
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      showAddedToast(newItem.title);
    },
  });

  const handleAdd = useCallback(
    async (item: TMDBSearchResult) => {
      const mediaType = getMediaType(item);
      if (isInWatchlist(item.id, mediaType)) return;

      setAddingIds((prev) => new Set(prev).add(item.id));
      try {
        await addMutation.mutateAsync({
          tmdbId: item.id,
          mediaType,
          title: getMediaTitle(item),
          originalTitle: item.original_title || item.original_name || undefined,
          posterPath: item.poster_path,
          backdropPath: item.backdrop_path,
          overview: item.overview,
          releaseDate: item.release_date || item.first_air_date,
          voteAverage: item.vote_average,
          voteCount: item.vote_count,
          genreIds: item.genre_ids,
          popularity: item.popularity,
        });
      } finally {
        setAddingIds((prev) => {
          const next = new Set(prev);
          next.delete(item.id);
          return next;
        });
      }
    },
    [addMutation, isInWatchlist]
  );

  const results = data?.results?.filter((r) => r.media_type !== 'person') ?? [];

  return createPortal(
    <div className="fixed inset-0 z-50">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={() => setSearchOpen(false)}
      />

      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.34, 1.1, 0.64, 1] }}
        className="absolute inset-x-0 top-0 mx-auto max-w-3xl px-3 sm:px-4 pt-3 sm:pt-16 flex flex-col"
        style={{ maxHeight: '100dvh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="relative mb-3 sm:mb-6 shrink-0">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            {isFetching ? (
              <div className="w-5 h-5 border-2 border-accent/40 border-t-accent rounded-full animate-spin" />
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-5 h-5 text-text-muted"
              >
                <circle cx="11" cy="11" r="8" />
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35" />
              </svg>
            )}
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher films et séries..."
            className="w-full pl-12 pr-14 py-3.5 sm:py-4 bg-[#1c1c2e] border border-white/10 focus:border-accent/50 rounded-2xl text-text-primary placeholder:text-text-muted text-sm sm:text-base outline-none transition-all shadow-modal focus:shadow-glow-sm"
          />
          {/* Close button */}
          <button
            onClick={() => setSearchOpen(false)}
            className="absolute inset-y-0 right-0 flex items-center justify-center w-12 text-text-muted hover:text-text-secondary transition-colors touch-manipulation"
            aria-label="Fermer la recherche"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <AnimatePresence mode="wait">
          {query.length >= 2 && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="bg-[#14141f]/90 backdrop-blur-xl border border-white/8 rounded-2xl p-3 sm:p-4 overflow-y-auto flex-1"
              style={{ maxHeight: 'calc(100dvh - 100px)' }}
            >
              <div className="flex items-center justify-between mb-3 shrink-0">
                <p className="text-xs text-text-muted">
                  {results.length} résultat{results.length > 1 ? 's' : ''} pour{' '}
                  <span className="text-text-secondary font-medium">"{debouncedQuery}"</span>
                </p>
                <button
                  onClick={() => setSearchOpen(false)}
                  className="text-xs text-text-muted hover:text-accent transition-colors hidden sm:block"
                >
                  ESC pour fermer
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
                {results.map((item) => {
                  const mediaType = getMediaType(item);
                  return (
                    <SearchResultCard
                      key={`${item.id}-${mediaType}`}
                      item={item}
                      onAdd={handleAdd}
                      isAdding={addingIds.has(item.id)}
                      isInWatchlist={isInWatchlist(item.id, mediaType)}
                    />
                  );
                })}
              </div>
            </motion.div>
          )}

          {query.length >= 2 && !isFetching && results.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-10 sm:py-16 text-text-muted"
            >
              <div className="text-4xl sm:text-5xl mb-4">🔍</div>
              <p className="text-base font-medium text-text-secondary">Aucun résultat</p>
              <p className="text-sm mt-1">Essayez un autre terme de recherche</p>
            </motion.div>
          )}

          {query.length < 2 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-10 sm:py-16 text-text-muted"
            >
              <div className="text-4xl sm:text-5xl mb-4">🎬</div>
              <p className="text-base font-medium text-text-secondary">Rechercher films et séries</p>
              <p className="text-sm mt-1">Ajoutez n'importe quoi à votre liste instantanément</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>,
    document.body
  );
}
