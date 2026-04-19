import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tmdbApi, getTMDBImageUrl } from '../../api/tmdb';
import { watchlistApi } from '../../api/watchlist';
import { useWatchlistStore } from '../../store/watchlistStore';
import { DetailModalSkeleton } from '../ui/Skeleton';
import { useToast } from '../../hooks/useToast';
import { showAddedToast, showWatchedToast } from '../ui/Toast';
import { showRemovedToast } from '../ui/Toast';

const PRIORITY_OPTIONS = [
  { value: 'high', label: 'Haute', icon: '🔴' },
  { value: 'medium', label: 'Moyenne', icon: '🟡' },
  { value: 'low', label: 'Faible', icon: '🟢' },
] as const;

function StarSelector({ value, onChange }: { value: number | null; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="flex items-center gap-0.5 sm:gap-1 flex-wrap">
      {Array.from({ length: 10 }).map((_, i) => {
        const starVal = i + 1;
        const filled = (hovered !== null ? hovered : value ?? 0) >= starVal;
        return (
          <button
            key={i}
            type="button"
            onMouseEnter={() => setHovered(starVal)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onChange(value === starVal ? 0 : starVal)}
            className="transition-transform hover:scale-125 touch-manipulation"
          >
            <svg
              viewBox="0 0 24 24"
              fill={filled ? '#f59e0b' : 'none'}
              stroke={filled ? '#f59e0b' : 'rgba(240,240,255,0.2)'}
              strokeWidth="2"
              className="w-4 h-4 sm:w-5 sm:h-5"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
        );
      })}
      {value ? <span className="text-xs text-text-muted ml-1">{value}/10</span> : null}
    </div>
  );
}

export default function ItemDetailModal() {
  const {
    activeItemDetail,
    activeTMDBDetail,
    setActiveItemDetail,
    setActiveTMDBDetail,
    updateItem,
    addItem,
    isInWatchlist,
    getWatchlistItem,
    folders,
  } = useWatchlistStore();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [userRating, setUserRating] = useState<number | null>(activeItemDetail?.userRating ?? null);
  const [userNotes, setUserNotes] = useState(activeItemDetail?.userNotes ?? '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | null>(
    activeItemDetail?.priority ?? null
  );
  const [watched, setWatched] = useState(activeItemDetail?.watched ?? false);
  const [isDirty, setIsDirty] = useState(false);

  const tmdbId = activeTMDBDetail?.id ?? activeItemDetail?.tmdbId;
  const mediaType = activeTMDBDetail?.mediaType ?? activeItemDetail?.mediaType ?? 'movie';

  useEffect(() => {
    if (activeItemDetail) {
      setUserRating(activeItemDetail.userRating);
      setUserNotes(activeItemDetail.userNotes ?? '');
      setPriority(activeItemDetail.priority);
      setWatched(activeItemDetail.watched);
    }
  }, [activeItemDetail]);

  const { data: detail, isLoading } = useQuery({
    queryKey: ['tmdb-detail', mediaType, tmdbId],
    queryFn: () =>
      mediaType === 'movie' ? tmdbApi.getMovie(tmdbId!) : tmdbApi.getTv(tmdbId!),
    enabled: !!tmdbId,
    staleTime: 1000 * 60 * 10,
  });

  const updateMutation = useMutation({
    mutationFn: (data: Parameters<typeof watchlistApi.update>[1]) =>
      watchlistApi.update(activeItemDetail!.id, data),
    onSuccess: (updated) => {
      updateItem(activeItemDetail!.id, updated);
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      setIsDirty(false);
      toast.success('Sauvegardé !');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const addMutation = useMutation({
    mutationFn: watchlistApi.add,
    onSuccess: (newItem) => {
      addItem(newItem);
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      showAddedToast(newItem.title);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const removeFolderMutation = useMutation({
    mutationFn: () => watchlistApi.update(activeItemDetail!.id, { folderId: null }),
    onSuccess: () => {
      updateItem(activeItemDetail!.id, { folderId: null });
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      toast.success('Retiré du dossier');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const watchMutation = useMutation({
    mutationFn: ({ w }: { w: boolean }) =>
      watchlistApi.update(activeItemDetail!.id, { watched: w }),
    onSuccess: (updated) => {
      updateItem(activeItemDetail!.id, { watched: updated.watched, watchedAt: updated.watchedAt });
      setWatched(updated.watched);
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      showWatchedToast(activeItemDetail!.title, updated.watched);
    },
  });

  const handleClose = () => {
    setActiveItemDetail(null);
    setActiveTMDBDetail(null);
  };

  const handleSave = () => {
    if (!activeItemDetail) return;
    updateMutation.mutate({ userRating, userNotes: userNotes || null, priority });
  };

  const handleAddToWatchlist = () => {
    if (!detail) return;
    const title = 'title' in detail ? detail.title : detail.name;
    const releaseDate = 'release_date' in detail ? detail.release_date : detail.first_air_date;
    const runtime =
      'runtime' in detail ? detail.runtime ?? undefined : detail.episode_run_time?.[0];

    addMutation.mutate({
      tmdbId: detail.id,
      mediaType,
      title,
      posterPath: detail.poster_path,
      backdropPath: detail.backdrop_path,
      overview: detail.overview,
      releaseDate,
      voteAverage: detail.vote_average,
      voteCount: detail.vote_count,
      genreIds: detail.genres.map((g) => g.id),
      genreNames: detail.genres.map((g) => g.name),
      runtime,
      popularity: detail.popularity,
    });
  };

  const backdropUrl = detail?.backdrop_path
    ? getTMDBImageUrl(detail.backdrop_path, 'w1280')
    : null;
  const posterUrl = detail?.poster_path
    ? getTMDBImageUrl(detail.poster_path, 'w342')
    : null;

  const title = detail ? ('title' in detail ? detail.title : detail.name) : '';
  const year = detail
    ? ('release_date' in detail
        ? detail.release_date
        : detail.first_air_date || ''
      )?.substring(0, 4)
    : '';
  const runtime = detail
    ? 'runtime' in detail
      ? detail.runtime
      : detail.episode_run_time?.[0]
    : null;

  const cast = detail?.credits?.cast?.slice(0, 6) ?? [];
  const director = detail?.credits?.crew?.find((c) => c.job === 'Director');

  const inWatchlist = tmdbId ? isInWatchlist(tmdbId, mediaType as 'movie' | 'tv') : false;
  const watchlistItemForTMDB = tmdbId
    ? getWatchlistItem(tmdbId, mediaType as 'movie' | 'tv')
    : undefined;
  const effectiveWatchlistItem = activeItemDetail || watchlistItemForTMDB;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={handleClose}
      />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.3, ease: [0.34, 1.1, 0.64, 1] }}
        className="relative z-10 w-full max-w-3xl bg-[#14141f] border border-white/8 rounded-t-2xl sm:rounded-2xl shadow-modal overflow-hidden flex flex-col"
        style={{ maxHeight: '92dvh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 flex items-center justify-center rounded-xl bg-black/60 backdrop-blur-sm text-white/70 hover:text-white hover:bg-black/80 transition-all"
          aria-label="Fermer"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4.5 h-4.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Drag handle — visible on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0 shrink-0">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        <div className="overflow-y-auto flex-1">
          {isLoading ? (
            <DetailModalSkeleton />
          ) : detail ? (
            <>
              {/* Backdrop */}
              <div className="relative h-36 sm:h-56 md:h-64 overflow-hidden bg-[#08080f] shrink-0">
                {backdropUrl ? (
                  <>
                    <img
                      src={backdropUrl}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover scale-105"
                      style={{ filter: 'blur(2px) brightness(0.5)' }}
                    />
                    <img
                      src={backdropUrl}
                      alt={title}
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ objectPosition: 'center 20%' }}
                    />
                  </>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-accent/20 via-[#1c1c2e] to-[#08080f]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#14141f] via-[#14141f]/40 to-transparent" />
              </div>

              <div className="px-4 sm:px-6 pb-6">
                {/* Poster + title row */}
                <div className="flex gap-3 sm:gap-4 -mt-12 sm:-mt-16 mb-4 sm:mb-5 relative">
                  <div className="w-16 sm:w-28 md:w-32 shrink-0">
                    <div className="poster-ratio rounded-xl overflow-hidden border-2 border-white/10 shadow-card bg-[#10101a]">
                      {posterUrl ? (
                        <img src={posterUrl} alt={title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-2xl">{title[0]}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 pt-14 sm:pt-20">
                    <h2 className="text-lg sm:text-2xl font-bold text-text-primary leading-tight line-clamp-2">
                      {title}
                    </h2>
                    {'tagline' in detail && detail.tagline && (
                      <p className="text-xs sm:text-sm text-text-muted italic mt-0.5 line-clamp-1">
                        "{detail.tagline}"
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {year && <span className="text-xs text-text-secondary">{year}</span>}
                      {runtime && (
                        <>
                          <span className="text-text-muted text-xs">·</span>
                          <span className="text-xs text-text-secondary">{runtime} min</span>
                        </>
                      )}
                      {'number_of_seasons' in detail && (
                        <>
                          <span className="text-text-muted text-xs">·</span>
                          <span className="text-xs text-text-secondary">
                            {detail.number_of_seasons} saison
                            {detail.number_of_seasons !== 1 ? 's' : ''}
                          </span>
                        </>
                      )}
                      <span className="text-xs font-semibold px-1.5 py-0.5 rounded-md bg-white/8 text-text-muted uppercase tracking-wide">
                        {mediaType === 'movie' ? 'Film' : 'Série'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Genres */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {detail.genres.map((g) => (
                    <span
                      key={g.id}
                      className="px-2.5 py-1 rounded-full text-xs font-medium bg-accent/15 text-accent/90 border border-accent/20"
                    >
                      {g.name}
                    </span>
                  ))}
                </div>

                {/* Stats bar */}
                <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-5 p-3 bg-white/3 rounded-xl border border-white/5 overflow-x-auto scrollbar-none">
                  <div className="text-center shrink-0">
                    <div className="text-xl sm:text-2xl font-black text-text-primary">
                      {detail.vote_average.toFixed(1)}
                    </div>
                    <div className="text-[10px] text-text-muted uppercase tracking-wider">TMDB</div>
                  </div>
                  <div className="h-8 w-px bg-white/8 shrink-0" />
                  <div className="text-center shrink-0">
                    <div className="text-sm font-semibold text-text-secondary">
                      {detail.vote_count.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-text-muted uppercase tracking-wider">Votes</div>
                  </div>
                  {director && (
                    <>
                      <div className="h-8 w-px bg-white/8 shrink-0" />
                      <div className="shrink-0">
                        <div className="text-xs font-semibold text-text-secondary truncate max-w-[100px] sm:max-w-none">
                          {director.name}
                        </div>
                        <div className="text-[10px] text-text-muted uppercase tracking-wider">
                          Réalisateur
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {detail.overview && (
                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4 sm:mb-5">
                    {detail.overview}
                  </p>
                )}

                {/* Cast */}
                {cast.length > 0 && (
                  <div className="mb-4 sm:mb-5">
                    <h3 className="text-xs font-semibold text-text-muted uppercase tracking-widest mb-3">
                      Casting
                    </h3>
                    <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-1 scroll-row">
                      {cast.map((actor) => (
                        <div key={actor.id} className="text-center shrink-0 w-11 sm:w-14">
                          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-[#1c1c2e] border border-white/8 mb-1">
                            {actor.profile_path ? (
                              <img
                                src={getTMDBImageUrl(actor.profile_path, 'w92')}
                                alt={actor.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-lg font-bold text-text-muted">
                                {actor.name[0]}
                              </div>
                            )}
                          </div>
                          <p className="text-[9px] sm:text-[10px] font-medium text-text-secondary line-clamp-1">
                            {actor.name}
                          </p>
                          <p className="text-[8px] sm:text-[9px] text-text-muted line-clamp-1">
                            {actor.character}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* User section */}
                {effectiveWatchlistItem && (
                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <h3 className="text-xs font-semibold text-text-muted uppercase tracking-widest">
                      Mon Avis
                    </h3>

                    {/* Dossier actuel */}
                    {activeItemDetail?.folderId && (() => {
                      const currentFolder = folders.find((f) => f.id === activeItemDetail.folderId);
                      if (!currentFolder) return null;
                      return (
                        <div className="flex items-center justify-between p-3 bg-white/3 rounded-xl border border-white/5">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{currentFolder.icon}</span>
                            <div>
                              <p className="text-xs font-medium text-text-secondary">{currentFolder.name}</p>
                              <p className="text-[10px] text-text-muted">Dossier actuel</p>
                            </div>
                          </div>
                          <button
                            onClick={() => removeFolderMutation.mutate()}
                            disabled={removeFolderMutation.isPending}
                            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-text-muted hover:text-text-secondary border border-white/8 transition-all disabled:opacity-50"
                          >
                            Retirer
                          </button>
                        </div>
                      );
                    })()}

                    {/* Statut vu */}
                    <div className="flex items-center justify-between p-3 bg-white/3 rounded-xl border border-white/5">
                      <div>
                        <p className="text-sm font-medium text-text-primary">Vu</p>
                        {effectiveWatchlistItem.watchedAt && (
                          <p className="text-xs text-text-muted">
                            {new Date(effectiveWatchlistItem.watchedAt).toLocaleDateString('fr-FR')}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          if (activeItemDetail) {
                            watchMutation.mutate({ w: !watched });
                          }
                        }}
                        disabled={!activeItemDetail}
                        className={`relative w-11 h-6 rounded-full transition-all ${
                          watched ? 'bg-[#22c55e]' : 'bg-white/10'
                        }`}
                      >
                        <div
                          className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                            watched ? 'translate-x-5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Note par étoiles */}
                    <div>
                      <label className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-2">
                        Ma Note
                      </label>
                      <StarSelector
                        value={userRating}
                        onChange={(v) => {
                          setUserRating(v || null);
                          setIsDirty(true);
                        }}
                      />
                    </div>

                    {/* Priorité */}
                    <div>
                      <label className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-2">
                        Priorité
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            setPriority(null);
                            setIsDirty(true);
                          }}
                          className={`px-3 py-2 rounded-lg text-xs font-medium transition-all touch-manipulation min-h-[40px] ${
                            priority === null
                              ? 'bg-white/15 text-text-primary'
                              : 'bg-white/5 text-text-muted hover:bg-white/8'
                          }`}
                        >
                          Aucune
                        </button>
                        {PRIORITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setPriority(opt.value);
                              setIsDirty(true);
                            }}
                            className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-1 touch-manipulation min-h-[40px] ${
                              priority === opt.value
                                ? 'bg-white/15 text-text-primary'
                                : 'bg-white/5 text-text-muted hover:bg-white/8'
                            }`}
                          >
                            {opt.icon} {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-2">
                        Notes
                      </label>
                      <textarea
                        value={userNotes}
                        onChange={(e) => {
                          setUserNotes(e.target.value);
                          setIsDirty(true);
                        }}
                        placeholder="Vos impressions..."
                        rows={3}
                        className="w-full bg-white/5 border border-white/8 focus:border-accent/40 rounded-xl px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors resize-none"
                      />
                    </div>

                    <AnimatePresence>
                      {isDirty && (
                        <motion.button
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          onClick={handleSave}
                          disabled={updateMutation.isPending}
                          className="w-full py-3 rounded-xl bg-accent hover:bg-accent-light text-white text-sm font-semibold transition-all shadow-glow-sm disabled:opacity-50 touch-manipulation min-h-[44px]"
                        >
                          {updateMutation.isPending ? 'Sauvegarde...' : 'Sauvegarder'}
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {!inWatchlist && activeTMDBDetail && (
                  <div className="pt-4 border-t border-white/5">
                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={handleAddToWatchlist}
                      disabled={addMutation.isPending}
                      className="w-full py-3.5 rounded-xl bg-accent hover:bg-accent-light text-white text-sm font-semibold transition-all shadow-glow-sm disabled:opacity-50 flex items-center justify-center gap-2 touch-manipulation min-h-[44px]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="w-4 h-4"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                      {addMutation.isPending ? 'Ajout...' : 'Ajouter à ma liste'}
                    </motion.button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-12 text-center">
              <p className="text-text-muted">Impossible de charger les détails.</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
