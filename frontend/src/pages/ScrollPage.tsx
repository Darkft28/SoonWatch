import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tmdbApi, getTMDBImageUrl, getMediaTitle, getMediaYear, getMediaType } from '../api/tmdb';
import { watchlistApi, AddToWatchlistPayload } from '../api/watchlist';
import { swipeApi } from '../api/swipe';
import { useWatchlistStore } from '../store/watchlistStore';
import { TMDBSearchResult } from '../types';

// ─── Genre map (TMDB static IDs) ────────────────────────────────────────────
const GENRE_MAP: Record<number, string> = {
  28: 'Action', 12: 'Aventure', 16: 'Animation', 35: 'Comédie',
  80: 'Crime', 99: 'Documentaire', 18: 'Drame', 10751: 'Famille',
  14: 'Fantaisie', 36: 'Histoire', 27: 'Horreur', 10402: 'Musique',
  9648: 'Mystère', 10749: 'Romance', 878: 'Sci-Fi', 10770: 'TV Film',
  53: 'Thriller', 10752: 'Guerre', 37: 'Western',
  10759: 'Action & Aventure', 10762: 'Kids', 10763: 'Actualités',
  10764: 'Réalité', 10765: 'Sci-Fi & Fantaisie', 10766: 'Soap',
  10767: 'Talk', 10768: 'Guerre & Politique',
};

// ─── Sort options rotated to vary content ────────────────────────────────────
const SORT_OPTIONS = [
  'popularity.desc',
  'vote_average.desc',
  'revenue.desc',
  'primary_release_date.desc',
  'vote_count.desc',
];

function randomPage(max = 300) {
  return Math.floor(Math.random() * max) + 1;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Skeleton ────────────────────────────────────────────────────────────────
function CardSkeleton() {
  return (
    <div className="absolute inset-0 bg-[#10101a] flex flex-col">
      <div className="flex-1 animate-pulse bg-white/5" />
      <div className="p-6 space-y-3">
        <div className="h-7 w-2/3 rounded-lg bg-white/10 animate-pulse" />
        <div className="h-4 w-1/4 rounded bg-white/8 animate-pulse" />
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-full bg-white/8 animate-pulse" />
          <div className="h-5 w-20 rounded-full bg-white/8 animate-pulse" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-full rounded bg-white/6 animate-pulse" />
          <div className="h-3 w-5/6 rounded bg-white/6 animate-pulse" />
          <div className="h-3 w-4/6 rounded bg-white/6 animate-pulse" />
        </div>
        <div className="flex gap-4 pt-2">
          <div className="flex-1 h-16 rounded-2xl bg-white/8 animate-pulse" />
          <div className="flex-1 h-16 rounded-2xl bg-white/8 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────
function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-8 text-center bg-[#08080f]">
      <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10 text-text-muted">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
        </svg>
      </div>
      <div>
        <p className="text-xl font-bold text-text-primary mb-2">Tout vu !</p>
        <p className="text-sm text-text-muted leading-relaxed">
          Vous avez parcouru tout le catalogue disponible. Revenez plus tard ou rechargez pour recommencer.
        </p>
      </div>
      <button
        onClick={onReset}
        className="px-6 py-3 rounded-xl bg-accent text-white font-semibold text-sm transition-opacity hover:opacity-80 active:opacity-70"
      >
        Recommencer
      </button>
    </div>
  );
}

// ─── Single swipeable card ───────────────────────────────────────────────────
interface SwipeCardProps {
  item: TMDBSearchResult;
  onLike: () => void;
  onPass: () => void;
  isTop: boolean;
  zIndex: number;
}

function SwipeCard({ item, onLike, onPass, isTop, zIndex }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-18, 0, 18]);
  const likeOpacity = useTransform(x, [20, 100], [0, 1]);
  const passOpacity = useTransform(x, [-100, -20], [1, 0]);

  const mediaType = getMediaType(item);
  const title = getMediaTitle(item);
  const year = getMediaYear(item);
  const imageUrl = getTMDBImageUrl(item.backdrop_path || item.poster_path, 'original');
  const genres = (item.genre_ids || [])
    .slice(0, 3)
    .map((id) => GENRE_MAP[id])
    .filter(Boolean);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (!isTop) return;
    if (info.offset.x > 80) {
      onLike();
    } else if (info.offset.x < -80) {
      onPass();
    }
  };

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
      style={{ x, rotate, zIndex }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 1.02 }}
    >
      {/* Card body */}
      <div className="absolute inset-0 overflow-hidden rounded-none md:rounded-2xl bg-[#10101a]">
        {/* Background image */}
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] to-[#16213e]" />
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/10" />

        {/* LIKE indicator */}
        <motion.div
          className="absolute top-1/3 right-6 border-4 border-[#22c55e] rounded-xl px-4 py-2 rotate-[-15deg]"
          style={{ opacity: likeOpacity }}
        >
          <span className="text-[#22c55e] text-3xl font-black tracking-widest">LIKE</span>
        </motion.div>

        {/* PASS indicator */}
        <motion.div
          className="absolute top-1/3 left-6 border-4 border-[#ef4444] rounded-xl px-4 py-2 rotate-[15deg]"
          style={{ opacity: passOpacity }}
        >
          <span className="text-[#ef4444] text-3xl font-black tracking-widest">PASSER</span>
        </motion.div>

        {/* Content overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-5 pb-6 space-y-3">
          {/* Title row */}
          <div>
            <h2 className="text-2xl font-black text-white leading-tight line-clamp-2">{title}</h2>
            <div className="flex items-center gap-3 mt-1">
              {year && <span className="text-sm text-white/70 font-medium">{year}</span>}
              <div className="flex items-center gap-1">
                <svg viewBox="0 0 20 20" fill="#f59e0b" className="w-3.5 h-3.5">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-sm text-white/70 font-medium">{item.vote_average.toFixed(1)}</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/10 text-white/60">
                {mediaType === 'movie' ? 'Film' : 'Série'}
              </span>
            </div>
          </div>

          {/* Genres */}
          {genres.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {genres.map((g) => (
                <span
                  key={g}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/12 text-white/80 backdrop-blur-sm"
                >
                  {g}
                </span>
              ))}
            </div>
          )}

          {/* Overview */}
          {item.overview && (
            <p className="text-sm text-white/65 leading-relaxed line-clamp-3">{item.overview}</p>
          )}

          {/* Action buttons */}
          <div className="flex gap-3 pt-1">
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onPass();
              }}
              className="flex-1 min-h-[64px] flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#ef4444]/15 border border-[#ef4444]/30 text-[#ef4444] font-bold text-sm transition-all active:scale-95 active:bg-[#ef4444]/25 hover:bg-[#ef4444]/20"
              aria-label="Passer"
            >
              <span className="text-2xl leading-none">✕</span>
              <span className="text-[11px] font-semibold tracking-wide">Passer</span>
            </button>
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onLike();
              }}
              className="flex-1 min-h-[64px] flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#22c55e] font-bold text-sm transition-all active:scale-95 active:bg-[#22c55e]/25 hover:bg-[#22c55e]/20"
              aria-label="Aimer"
            >
              <span className="text-2xl leading-none">♥</span>
              <span className="text-[11px] font-semibold tracking-wide">Aimer</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ScrollPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isInWatchlist, addItem } = useWatchlistStore();

  // Passed IDs set for filtering
  const [passedSet, setPassedSet] = useState<Set<string>>(new Set());
  // Accumulated card deck across all fetched pages
  const [deck, setDeck] = useState<TMDBSearchResult[]>([]);
  const sortRef = useRef(0);
  // Current card index (top of deck)
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExhausted, setIsExhausted] = useState(false);
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  // Track processed IDs to avoid duplicates
  const seenIds = useRef<Set<string>>(new Set());
  const isFetching = useRef(false);

  // ── Fetch passed list once ─────────────────────────────────────────────────
  const { data: passedData, isLoading: isLoadingPassed } = useQuery({
    queryKey: ['swipe', 'passed'],
    queryFn: swipeApi.getPassed,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (passedData) {
      const s = new Set<string>(
        passedData.passed.map((p) => `${p.tmdbId}-${p.mediaType}`)
      );
      setPassedSet(s);
    }
  }, [passedData]);

  // ── Fetch one random page and append shuffled results ────────────────────
  const fetchNextPage = useCallback(async () => {
    if (isFetching.current || isExhausted) return;
    isFetching.current = true;

    const mediaType: 'movie' | 'tv' = Math.random() < 0.65 ? 'movie' : 'tv';
    const sort_by = SORT_OPTIONS[sortRef.current % SORT_OPTIONS.length];
    sortRef.current += 1;
    const page = randomPage(mediaType === 'movie' ? 300 : 150);

    try {
      const res = await tmdbApi.discover(mediaType, {
        sort_by,
        page,
        'vote_count.gte': 20,
        'vote_average.gte': 5,
        include_adult: false,
      });

      const typed = res.results.map((r) => ({
        ...r,
        media_type: mediaType,
      }));

      const fresh = shuffle(typed).filter((item) => {
        const mt = getMediaType(item);
        const key = `${item.id}-${mt}`;
        if (seenIds.current.has(key)) return false;
        if (passedSet.has(key)) return false;
        if (isInWatchlist(item.id, mt)) return false;
        seenIds.current.add(key);
        return true;
      });

      setDeck((prev) => [...prev, ...fresh]);
    } catch {
      // Silently ignore fetch errors
    } finally {
      isFetching.current = false;
    }
  }, [isExhausted, passedSet, isInWatchlist]);

  // ── Initial load (wait for passed data) ───────────────────────────────────
  useEffect(() => {
    if (!isLoadingPassed) {
      fetchNextPage();
    }
  }, [isLoadingPassed]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Prefetch when 3 cards remain ──────────────────────────────────────────
  const remaining = deck.length - currentIndex;
  useEffect(() => {
    if (!isLoadingPassed && remaining <= 3 && !isExhausted) {
      fetchNextPage();
    }
  }, [remaining, isLoadingPassed, isExhausted, fetchNextPage]);

  // ── Mark exhausted when deck runs out and no more fetch expected ──────────
  useEffect(() => {
    if (!isLoadingPassed && deck.length > 0 && currentIndex >= deck.length) {
      setIsExhausted(true);
    }
  }, [currentIndex, deck.length, isLoadingPassed]);

  // ── Swipe mutation ─────────────────────────────────────────────────────────
  const swipeMutation = useMutation({
    mutationFn: swipeApi.swipe,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['swipe', 'passed'] });
    },
  });

  // ── Add to watchlist mutation ──────────────────────────────────────────────
  const addMutation = useMutation({
    mutationFn: (payload: AddToWatchlistPayload) => watchlistApi.add(payload),
    onSuccess: (newItem) => {
      addItem(newItem);
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
    },
  });

  const advance = useCallback(() => {
    setCurrentIndex((prev) => prev + 1);
    setExitDirection(null);
  }, []);

  const handleLike = useCallback(() => {
    const item = deck[currentIndex];
    if (!item) return;
    const mediaType = getMediaType(item);

    setExitDirection('right');

    swipeMutation.mutate({ tmdbId: item.id, mediaType, action: 'LIKED' });

    // Add to watchlist if not already there
    if (!isInWatchlist(item.id, mediaType)) {
      const payload: AddToWatchlistPayload = {
        tmdbId: item.id,
        mediaType,
        title: getMediaTitle(item),
        originalTitle: item.original_title ?? item.original_name ?? undefined,
        posterPath: item.poster_path,
        backdropPath: item.backdrop_path,
        overview: item.overview,
        releaseDate: item.release_date ?? item.first_air_date ?? undefined,
        voteAverage: item.vote_average,
        voteCount: item.vote_count,
        genreIds: item.genre_ids,
        popularity: item.popularity,
      };
      addMutation.mutate(payload);
    }

    setTimeout(advance, 320);
  }, [deck, currentIndex, swipeMutation, addMutation, isInWatchlist, advance]);

  const handlePass = useCallback(() => {
    const item = deck[currentIndex];
    if (!item) return;
    const mediaType = getMediaType(item);

    setExitDirection('left');

    // Add to passed set locally for instant filtering
    setPassedSet((prev) => {
      const next = new Set(prev);
      next.add(`${item.id}-${mediaType}`);
      return next;
    });

    swipeMutation.mutate({ tmdbId: item.id, mediaType, action: 'PASSED' });

    setTimeout(advance, 320);
  }, [deck, currentIndex, swipeMutation, advance]);

  const handleReset = () => {
    seenIds.current.clear();
    setDeck([]);
    setCurrentIndex(0);
    setSourceIndex(0);
    setPagePerSource(FEED_SOURCES.map(() => 1));
    setIsExhausted(false);
    setPassedSet(new Set());
    isFetching.current = false;
    queryClient.invalidateQueries({ queryKey: ['swipe', 'passed'] });
    fetchNextPage();
  };

  // ── Visible card slice: current + next 1 (for stacking effect) ───────────
  const visibleCards = deck.slice(currentIndex, currentIndex + 2);
  const isLoading = isLoadingPassed || (deck.length === 0 && !isExhausted);

  return (
    <div className="flex flex-col h-full bg-[#08080f] overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center px-4 py-3 shrink-0 z-10 bg-[#08080f]/80 backdrop-blur-md border-b border-white/5">
        <button
          onClick={() => navigate('/discover')}
          className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-secondary transition-colors mr-auto"
          aria-label="Retour à Découvrir"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          <span className="font-medium">Découvrir</span>
        </button>

        <h1 className="absolute left-1/2 -translate-x-1/2 text-base font-bold text-text-primary tracking-tight">
          Pour toi
        </h1>

        {/* Card counter */}
        {deck.length > 0 && !isExhausted && (
          <span className="ml-auto text-xs text-text-muted font-medium tabular-nums">
            {currentIndex + 1} / {deck.length}
          </span>
        )}
      </div>

      {/* Card viewport */}
      <div className="relative flex-1 overflow-hidden">
        {isLoading ? (
          <CardSkeleton />
        ) : isExhausted ? (
          <EmptyState onReset={handleReset} />
        ) : (
          <AnimatePresence mode="popLayout">
            {visibleCards.map((item, stackPos) => {
              const isTop = stackPos === 0;
              const globalIndex = currentIndex + stackPos;

              return (
                <motion.div
                  key={`${item.id}-${getMediaType(item)}-${globalIndex}`}
                  className="absolute inset-0"
                  initial={
                    isTop
                      ? false
                      : { scale: 0.94, y: 12, opacity: 0.6 }
                  }
                  animate={
                    isTop
                      ? { scale: 1, y: 0, opacity: 1 }
                      : { scale: 0.94, y: 12, opacity: 0.6 }
                  }
                  exit={
                    exitDirection === 'right'
                      ? { x: '120%', rotate: 20, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } }
                      : { x: '-120%', rotate: -20, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } }
                  }
                  transition={{ type: 'spring', damping: 26, stiffness: 260 }}
                  style={{ zIndex: 10 - stackPos }}
                >
                  <SwipeCard
                    item={item}
                    onLike={handleLike}
                    onPass={handlePass}
                    isTop={isTop}
                    zIndex={10 - stackPos}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
