import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { tmdbApi } from '../../api/tmdb';
import { useWatchlistStore } from '../../store/watchlistStore';

const CURRENT_YEAR = new Date().getFullYear();

const sortOptions = [
  { value: 'addedAt', label: "Date d'ajout" },
  { value: 'title', label: 'Titre A-Z' },
  { value: 'userRating', label: 'Ma Note' },
  { value: 'voteAverage', label: 'Note TMDB' },
  { value: 'releaseDate', label: 'Date de sortie' },
] as const;

export default function FilterBar() {
  const { filters, setFilters, resetFilters } = useWatchlistStore();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { data: movieGenres } = useQuery({
    queryKey: ['genres', 'movie'],
    queryFn: () => tmdbApi.getGenres('movie'),
    staleTime: Infinity,
  });

  const { data: tvGenres } = useQuery({
    queryKey: ['genres', 'tv'],
    queryFn: () => tmdbApi.getGenres('tv'),
    staleTime: Infinity,
  });

  const allGenres = [
    ...(movieGenres?.genres ?? []),
    ...(tvGenres?.genres ?? []),
  ]
    .filter((g, idx, arr) => arr.findIndex((x) => x.id === g.id) === idx)
    .sort((a, b) => a.name.localeCompare(b.name));

  const hasActiveFilters =
    filters.genres.length > 0 ||
    filters.mediaType !== 'all' ||
    filters.watchedStatus !== 'all' ||
    filters.ratingMin > 0 ||
    filters.ratingMax < 10 ||
    filters.yearMin !== null ||
    filters.yearMax !== null;

  const toggleGenre = (id: number) => {
    const isActive = filters.genres.includes(id);
    setFilters({
      genres: isActive ? filters.genres.filter((g) => g !== id) : [...filters.genres, id],
    });
  };

  return (
    <div className="px-3 sm:px-6 py-3 border-b border-white/5 bg-[#10101a]/50 space-y-3">
      {/* First row — horizontally scrollable on mobile */}
      <div className="overflow-x-auto scrollbar-none -mx-3 sm:mx-0 px-3 sm:px-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-max sm:min-w-0 sm:flex-wrap">
          {/* Type de média */}
          <div className="flex items-center bg-white/5 rounded-xl p-0.5 gap-0.5 shrink-0">
            {(['all', 'movie', 'tv'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilters({ mediaType: type })}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 touch-manipulation min-h-[34px] ${
                  filters.mediaType === type
                    ? 'bg-accent text-white shadow-glow-sm'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                {type === 'all' ? 'Tout' : type === 'movie' ? 'Films' : 'Séries'}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-white/10 shrink-0" />

          {/* Statut */}
          <div className="flex items-center bg-white/5 rounded-xl p-0.5 gap-0.5 shrink-0">
            {(['all', 'unwatched', 'watched'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilters({ watchedStatus: status })}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 touch-manipulation min-h-[34px] ${
                  filters.watchedStatus === status
                    ? 'bg-white/15 text-text-primary'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                {status === 'all' ? 'Tous' : status === 'unwatched' ? 'À voir' : 'Vus'}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-white/10 shrink-0" />

          {/* Tri */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-text-muted">Trier :</span>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ sortBy: e.target.value as typeof filters.sortBy })}
              className="bg-white/5 border border-white/8 rounded-lg px-2.5 py-2 text-xs text-text-secondary focus:outline-none focus:border-accent/40 transition-colors cursor-pointer min-h-[36px] touch-manipulation"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#1c1c2e]">
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              onClick={() =>
                setFilters({ sortOrder: filters.sortOrder === 'desc' ? 'asc' : 'desc' })
              }
              className="w-9 h-9 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-text-muted hover:text-text-secondary transition-colors shrink-0 touch-manipulation"
              title={filters.sortOrder === 'desc' ? 'Décroissant' : 'Croissant'}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                {filters.sortOrder === 'desc' ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                )}
              </svg>
            </button>
          </div>

          <div className="h-5 w-px bg-white/10 shrink-0 sm:hidden" />

          {/* Filtres avancés + réinitialiser — inline on mobile scroll row */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 touch-manipulation min-h-[34px] ${
                showAdvanced
                  ? 'bg-accent/15 text-accent border border-accent/30'
                  : 'bg-white/5 text-text-muted hover:text-text-secondary'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
              </svg>
              Filtres
            </button>

            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="px-3 py-2 rounded-lg text-xs text-[#ef4444]/70 hover:text-[#ef4444] hover:bg-[#ef4444]/10 transition-all shrink-0 touch-manipulation min-h-[34px]"
              >
                Réinitialiser
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filtres avancés */}
      <motion.div
        initial={false}
        animate={{ height: showAdvanced ? 'auto' : 0, opacity: showAdvanced ? 1 : 0 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="overflow-hidden"
      >
        <div className="space-y-3 pb-1">
          {/* Genres */}
          <div>
            <p className="text-[10px] font-semibold text-text-muted uppercase tracking-widest mb-2">Genres</p>
            <div className="flex flex-wrap gap-2">
              {allGenres.map((genre) => (
                <button
                  key={genre.id}
                  onClick={() => toggleGenre(genre.id)}
                  className={`px-2.5 py-1.5 rounded-full text-xs font-medium transition-all touch-manipulation min-h-[32px] ${
                    filters.genres.includes(genre.id)
                      ? 'bg-accent text-white shadow-glow-sm'
                      : 'bg-white/5 text-text-muted hover:bg-white/10 hover:text-text-secondary'
                  }`}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          </div>

          {/* Note et Année */}
          <div className="flex items-start gap-4 sm:gap-6 flex-wrap">
            {/* Note */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold text-text-muted uppercase tracking-widest">
                Note : {filters.ratingMin} – {filters.ratingMax}
              </p>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={filters.ratingMin}
                  onChange={(e) =>
                    setFilters({
                      ratingMin: Math.min(parseFloat(e.target.value), filters.ratingMax - 0.5),
                    })
                  }
                  className="w-24 sm:w-28 accent-accent touch-manipulation"
                />
                <span className="text-text-muted text-xs">à</span>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.5}
                  value={filters.ratingMax}
                  onChange={(e) =>
                    setFilters({
                      ratingMax: Math.max(parseFloat(e.target.value), filters.ratingMin + 0.5),
                    })
                  }
                  className="w-24 sm:w-28 accent-accent touch-manipulation"
                />
              </div>
            </div>

            {/* Année */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold text-text-muted uppercase tracking-widest">Année</p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1900}
                  max={CURRENT_YEAR}
                  placeholder="De"
                  value={filters.yearMin ?? ''}
                  onChange={(e) =>
                    setFilters({ yearMin: e.target.value ? parseInt(e.target.value) : null })
                  }
                  className="w-20 sm:w-24 bg-white/5 border border-white/8 rounded-lg px-2 py-2 text-xs text-text-secondary focus:outline-none focus:border-accent/40 transition-colors min-h-[36px]"
                />
                <span className="text-text-muted text-xs">—</span>
                <input
                  type="number"
                  min={1900}
                  max={CURRENT_YEAR}
                  placeholder="À"
                  value={filters.yearMax ?? ''}
                  onChange={(e) =>
                    setFilters({ yearMax: e.target.value ? parseInt(e.target.value) : null })
                  }
                  className="w-20 sm:w-24 bg-white/5 border border-white/8 rounded-lg px-2 py-2 text-xs text-text-secondary focus:outline-none focus:border-accent/40 transition-colors min-h-[36px]"
                />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
