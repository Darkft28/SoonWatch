import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TMDBSearchResult } from '../../types';
import { getTMDBImageUrl, getMediaTitle, getMediaYear, getMediaType } from '../../api/tmdb';
import { watchlistApi } from '../../api/watchlist';
import { useWatchlistStore } from '../../store/watchlistStore';
import { showAddedToast } from '../ui/Toast';

interface DiscoverCardProps {
  item: TMDBSearchResult;
  mediaTypeProp?: 'movie' | 'tv';
}

function RatingBadge({ rating }: { rating: number }) {
  const color =
    rating >= 7.5
      ? 'bg-[#22c55e]/20 text-[#22c55e] border-[#22c55e]/30'
      : rating >= 5
      ? 'bg-[#f59e0b]/20 text-[#f59e0b] border-[#f59e0b]/30'
      : 'bg-[#ef4444]/20 text-[#ef4444] border-[#ef4444]/30';

  return (
    <div className={`absolute top-2 right-2 px-1.5 py-0.5 rounded-lg text-xs font-bold border backdrop-blur-sm ${color}`}>
      {rating.toFixed(1)}
    </div>
  );
}

export default function DiscoverCard({ item, mediaTypeProp }: DiscoverCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { addItem, isInWatchlist, setActiveTMDBDetail } = useWatchlistStore();
  const queryClient = useQueryClient();

  const mediaType = mediaTypeProp ?? getMediaType(item);
  const title = getMediaTitle(item);
  const year = getMediaYear(item);
  const posterUrl = getTMDBImageUrl(item.poster_path, 'w342');
  const alreadyAdded = isInWatchlist(item.id, mediaType);

  const addMutation = useMutation({
    mutationFn: watchlistApi.add,
    onSuccess: (newItem) => {
      addItem(newItem);
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      showAddedToast(newItem.title);
    },
  });

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (alreadyAdded || addMutation.isPending) return;
    addMutation.mutate({
      tmdbId: item.id,
      mediaType,
      title,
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
  };

  return (
    <motion.div
      className="group relative shrink-0 w-28 sm:w-36 cursor-pointer"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => setActiveTMDBDetail({ id: item.id, mediaType })}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div
        className={`rounded-xl overflow-hidden bg-[#14141f] border transition-all ${
          isHovered
            ? 'border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_0_1px_rgba(124,92,252,0.2)]'
            : 'border-white/5'
        }`}
      >
        {/* Poster */}
        <div className="poster-ratio relative overflow-hidden bg-[#10101a]">
          {posterUrl && !imageError ? (
            <img
              src={posterUrl}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-300"
              style={{ transform: isHovered ? 'scale(1.08)' : 'scale(1)' }}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1c1c2e] to-[#08080f]">
              <span className="text-3xl font-bold text-white/15">{title[0]}</span>
            </div>
          )}

          {/* Hover overlay */}
          <motion.div
            initial={false}
            animate={{ opacity: isHovered ? 1 : 0 }}
            className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
          />

          {/* Rating badge */}
          {item.vote_average > 0 && <RatingBadge rating={item.vote_average} />}

          {/* Media type badge */}
          <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm rounded-md px-1.5 py-0.5 text-[9px] font-bold text-white/60 uppercase tracking-wider">
            {mediaType === 'movie' ? 'Film' : 'TV'}
          </div>

          {/* Add button — hover on pointer devices, always visible on touch */}
          <motion.div
            initial={false}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 8 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-2 left-2 right-2 hidden [@media(hover:hover)]:block"
          >
            <button
              onClick={handleAdd}
              disabled={alreadyAdded || addMutation.isPending}
              className={`w-full py-1.5 rounded-lg text-[11px] font-semibold transition-all touch-manipulation ${
                alreadyAdded
                  ? 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30 cursor-default'
                  : addMutation.isPending
                  ? 'bg-accent/40 text-white/60 cursor-wait'
                  : 'bg-accent hover:bg-accent-light text-white shadow-glow-sm'
              }`}
            >
              {alreadyAdded ? '✓ Dans ma liste' : addMutation.isPending ? '...' : '+ Ma liste'}
            </button>
          </motion.div>

          {/* Touch-only corner badge */}
          <div className="absolute bottom-1.5 right-1.5 [@media(hover:hover)]:hidden">
            <button
              onClick={handleAdd}
              disabled={alreadyAdded || addMutation.isPending}
              className={`w-7 h-7 flex items-center justify-center rounded-full text-[11px] font-bold touch-manipulation backdrop-blur-sm shadow-lg transition-all ${
                alreadyAdded
                  ? 'bg-[#22c55e]/80 text-white cursor-default'
                  : addMutation.isPending
                  ? 'bg-accent/50 text-white/60 cursor-wait'
                  : 'bg-accent text-white'
              }`}
            >
              {alreadyAdded ? '✓' : addMutation.isPending ? '…' : '+'}
            </button>
          </div>
        </div>

        {/* Card info */}
        <div className="p-2">
          <p className="text-[11px] font-semibold text-text-primary line-clamp-1">{title}</p>
          <p className="text-[10px] text-text-muted mt-0.5">{year}</p>
        </div>
      </div>

      {/* Glow effect on hover */}
      <motion.div
        initial={false}
        animate={{ opacity: isHovered ? 0.6 : 0 }}
        className="absolute -inset-1 rounded-xl pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 100%, rgba(124,92,252,0.2) 0%, transparent 70%)`,
          filter: 'blur(8px)',
          zIndex: -1,
        }}
      />
    </motion.div>
  );
}
