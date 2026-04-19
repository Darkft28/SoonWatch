import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tmdbApi, getTMDBImageUrl, getMediaTitle } from '../api/tmdb';
import { watchlistApi } from '../api/watchlist';
import { useWatchlistStore } from '../store/watchlistStore';
import CategoryRow from '../components/discover/CategoryRow';
import { showAddedToast } from '../components/ui/Toast';
import { Skeleton } from '../components/ui/Skeleton';

function HeroCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { addItem, isInWatchlist, setActiveTMDBDetail } = useWatchlistStore();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['trending', 'movie', 'week'],
    queryFn: () => tmdbApi.trending('movie', 'week'),
    staleTime: 1000 * 60 * 10,
  });

  const heroes = data?.results?.slice(0, 5) ?? [];

  useEffect(() => {
    if (heroes.length < 2) return;
    intervalRef.current = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % heroes.length);
    }, 6000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [heroes.length]);

  const addMutation = useMutation({
    mutationFn: watchlistApi.add,
    onSuccess: (newItem) => {
      addItem(newItem);
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      showAddedToast(newItem.title);
    },
  });

  if (heroes.length === 0) {
    return (
      <div className="relative h-[40vh] sm:h-[45vh] min-h-[240px] bg-[#10101a]">
        <Skeleton className="w-full h-full rounded-none" />
      </div>
    );
  }

  const current = heroes[currentIndex];
  const backdropUrl = getTMDBImageUrl(current.backdrop_path, 'original');
  const title = getMediaTitle(current);
  const year = (current.release_date || current.first_air_date || '').substring(0, 4);
  const alreadyAdded = isInWatchlist(current.id, 'movie');

  return (
    <div className="relative h-[40vh] sm:h-[45vh] min-h-[240px] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {backdropUrl && (
            <img
              src={backdropUrl}
              alt={title}
              className="w-full h-full object-cover"
              style={{ objectPosition: 'center 20%' }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080f] via-[#08080f]/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080f]/80 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 flex items-end pb-6 sm:pb-8 px-4 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`content-${currentIndex}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="max-w-lg"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold text-accent/80 uppercase tracking-widest bg-accent/15 px-2 py-0.5 rounded-full border border-accent/20">
                Tendance
              </span>
              <span className="text-xs text-text-muted">{year}</span>
              {current.vote_average > 0 && (
                <span className="text-xs text-[#f59e0b] font-semibold">
                  ★ {current.vote_average.toFixed(1)}
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-text-primary leading-tight mb-2 drop-shadow-lg">
              {title}
            </h2>

            {current.overview && (
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed line-clamp-2 mb-3 sm:mb-4 max-w-md drop-shadow">
                {current.overview}
              </p>
            )}

            <div className="flex items-center gap-2 sm:gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTMDBDetail({ id: current.id, mediaType: 'movie' })}
                className="px-4 sm:px-4 py-2.5 sm:py-2 rounded-xl bg-white text-[#08080f] text-xs sm:text-sm font-bold hover:bg-white/90 transition-all shadow-lg min-h-[40px] touch-manipulation"
              >
                Voir les détails
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  if (!alreadyAdded) {
                    addMutation.mutate({
                      tmdbId: current.id,
                      mediaType: 'movie',
                      title,
                      posterPath: current.poster_path,
                      backdropPath: current.backdrop_path,
                      overview: current.overview,
                      releaseDate: current.release_date,
                      voteAverage: current.vote_average,
                      voteCount: current.vote_count,
                      genreIds: current.genre_ids,
                      popularity: current.popularity,
                    });
                  }
                }}
                disabled={alreadyAdded || addMutation.isPending}
                className={`px-4 sm:px-4 py-2.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[40px] touch-manipulation ${
                  alreadyAdded
                    ? 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30'
                    : 'bg-accent/20 text-accent border border-accent/30 hover:bg-accent/30 shadow-glow-sm'
                }`}
              >
                {alreadyAdded ? '✓ Dans ma liste' : '+ Ma liste'}
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute bottom-4 right-4 sm:right-6 flex items-center gap-1.5">
        {heroes.map((_, i) => (
          <span
            key={i}
            role="button"
            aria-label={`Slide ${i + 1}`}
            onClick={() => {
              setCurrentIndex(i);
              if (intervalRef.current) clearInterval(intervalRef.current);
            }}
            style={{ height: '8px', width: i === currentIndex ? '20px' : '8px', display: 'block', flexShrink: 0 }}
            className={`rounded-full transition-all cursor-pointer ${
              i === currentIndex ? 'bg-white' : 'bg-white/40 hover:bg-white/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

const GENRES = [
  { id: 28, name: 'Action' },
  { id: 35, name: 'Comédie' },
  { id: 18, name: 'Drame' },
  { id: 27, name: 'Horreur' },
  { id: 878, name: 'Science-Fiction' },
  { id: 53, name: 'Thriller' },
  { id: 10749, name: 'Romance' },
  { id: 16, name: 'Animation' },
  { id: 99, name: 'Documentaire' },
  { id: 12, name: 'Aventure' },
];

export default function DiscoverPage() {
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);

  return (
    <div className="h-full overflow-y-auto">
      <HeroCarousel />

      <div className="py-4 sm:py-6 space-y-6 sm:space-y-8">
        {/* Filtres par genre */}
        <div className="px-3 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scroll-row">
            <button
              onClick={() => setSelectedGenre(null)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all touch-manipulation min-h-[36px] ${
                selectedGenre === null
                  ? 'bg-accent text-white shadow-glow-sm'
                  : 'bg-white/5 text-text-muted hover:text-text-secondary hover:bg-white/8'
              }`}
            >
              Tous les genres
            </button>
            {GENRES.map((genre) => (
              <button
                key={genre.id}
                onClick={() => setSelectedGenre(genre.id === selectedGenre ? null : genre.id)}
                className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition-all touch-manipulation min-h-[36px] ${
                  selectedGenre === genre.id
                    ? 'bg-accent text-white shadow-glow-sm'
                    : 'bg-white/5 text-text-muted hover:text-text-secondary hover:bg-white/8'
                }`}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>

        {selectedGenre ? (
          <CategoryRow
            title={`Films ${GENRES.find((g) => g.id === selectedGenre)?.name ?? ''}`}
            queryKey={['discover', 'movie', 'genre', String(selectedGenre)]}
            queryFn={() =>
              tmdbApi.discover('movie', {
                with_genres: String(selectedGenre),
                sort_by: 'popularity.desc',
              })
            }
            mediaType="movie"
          />
        ) : (
          <>
            <CategoryRow
              title="Tendances de la semaine"
              queryKey={['trending', 'all', 'week']}
              queryFn={() => tmdbApi.trending('all', 'week')}
            />

            <CategoryRow
              title="Films populaires"
              queryKey={['popular', 'movie']}
              queryFn={() => tmdbApi.getPopular('movie')}
              mediaType="movie"
            />

            <CategoryRow
              title="Séries populaires"
              queryKey={['popular', 'tv']}
              queryFn={() => tmdbApi.getPopular('tv')}
              mediaType="tv"
            />

            <CategoryRow
              title="Films les mieux notés"
              queryKey={['top_rated', 'movie']}
              queryFn={() => tmdbApi.getTopRated('movie')}
              mediaType="movie"
            />

            <CategoryRow
              title="Séries les mieux notées"
              queryKey={['top_rated', 'tv']}
              queryFn={() => tmdbApi.getTopRated('tv')}
              mediaType="tv"
            />

            <CategoryRow
              title="Prochainement"
              queryKey={['upcoming']}
              queryFn={() => tmdbApi.getUpcoming()}
              mediaType="movie"
            />
          </>
        )}
      </div>
    </div>
  );
}
