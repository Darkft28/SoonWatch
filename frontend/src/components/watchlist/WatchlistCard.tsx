import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { WatchlistItem } from '../../types';
import { getTMDBImageUrl } from '../../api/tmdb';
import { watchlistApi } from '../../api/watchlist';
import { useWatchlistStore } from '../../store/watchlistStore';
import { showRemovedToast, showWatchedToast } from '../ui/Toast';

interface WatchlistCardProps {
  item: WatchlistItem;
  isDragging?: boolean;
}

function getPriorityColor(priority: string | null) {
  switch (priority) {
    case 'high': return '#ef4444';
    case 'medium': return '#f59e0b';
    case 'low': return '#22c55e';
    default: return 'transparent';
  }
}

function StarRating({ rating }: { rating: number | null }) {
  if (!rating) return null;
  const stars = Math.round(rating / 2);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          fill={i < stars ? '#f59e0b' : 'none'}
          stroke={i < stars ? '#f59e0b' : 'rgba(240,240,255,0.2)'}
          strokeWidth="2"
          className="w-2.5 h-2.5"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function WatchlistCard({ item, isDragging = false }: WatchlistCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { updateItem, removeItem, setActiveItemDetail } = useWatchlistStore();
  const queryClient = useQueryClient();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.35 : 1,
  };

  const watchMutation = useMutation({
    mutationFn: ({ watched }: { watched: boolean }) =>
      watchlistApi.update(item.id, { watched }),
    onSuccess: (updated) => {
      updateItem(item.id, { watched: updated.watched, watchedAt: updated.watchedAt });
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      showWatchedToast(item.title, updated.watched);
    },
  });

  const removeMutation = useMutation({
    mutationFn: () => watchlistApi.remove(item.id),
    onSuccess: () => {
      removeItem(item.id);
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      showRemovedToast(item.title);
    },
  });

  const posterUrl = getTMDBImageUrl(item.posterPath, 'w342');
  const year = item.releaseDate ? item.releaseDate.substring(0, 4) : null;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      // Whole card is the drag handle
      {...attributes}
      {...listeners}
      className={`group relative bg-[#14141f] rounded-2xl overflow-hidden border transition-all select-none cursor-grab active:cursor-grabbing ${
        isDragging || isSortableDragging
          ? 'border-accent/50 shadow-glow-md z-50'
          : 'border-white/5 hover:border-white/12 card-glow'
      } ${item.watched ? 'opacity-60 hover:opacity-80' : ''}`}
      onClick={() => {
        if (!isSortableDragging) setActiveItemDetail(item);
      }}
    >
      {item.priority && (
        <div
          className="absolute top-0 left-0 right-0 h-0.5 z-10"
          style={{ backgroundColor: getPriorityColor(item.priority) }}
        />
      )}

      <div className="poster-ratio relative overflow-hidden bg-[#10101a]">
        {posterUrl && !imageError ? (
          <img
            src={posterUrl}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-400"
            style={{ transform: isHovered ? 'scale(1.06)' : 'scale(1)' }}
            onError={() => setImageError(true)}
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${item.posterPath ? '#1c1c2e' : '#7c5cfc33'} 0%, #08080f 100%)`,
            }}
          >
            <span className="text-4xl font-black text-white/15">{item.title[0]}</span>
          </div>
        )}

        <motion.div
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent"
        />

        {item.watched && (
          <div className="absolute top-2 right-2 w-6 h-6 bg-[#22c55e] rounded-full flex items-center justify-center shadow-lg z-10">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-3 h-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
        )}

        {item.voteAverage && item.voteAverage > 0 && (
          <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm rounded-lg px-1.5 py-0.5 text-xs font-bold text-white/80 z-10">
            {item.voteAverage.toFixed(1)}
          </div>
        )}

        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm rounded-md px-1.5 py-0.5 text-[10px] font-bold text-white/50 uppercase tracking-wider z-10">
          {item.mediaType === 'movie' ? 'Film' : 'Série'}
        </div>

        {/* Action buttons — stop drag propagation */}
        {/* On touch devices (hover:none), always visible; on pointer devices, shown on hover */}
        <motion.div
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 8 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-3 left-3 right-3 gap-2 z-20 hidden [@media(hover:hover)]:flex"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => watchMutation.mutate({ watched: !item.watched })}
            disabled={watchMutation.isPending}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              item.watched
                ? 'bg-[#22c55e]/20 text-[#22c55e] hover:bg-[#22c55e]/30 border border-[#22c55e]/30'
                : 'bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm'
            }`}
          >
            {item.watched ? '✓ Vu' : 'Marquer vu'}
          </button>
          <button
            onClick={() => removeMutation.mutate()}
            disabled={removeMutation.isPending}
            className="w-8 h-7 flex items-center justify-center rounded-lg bg-[#ef4444]/20 text-[#ef4444] hover:bg-[#ef4444]/30 border border-[#ef4444]/30 transition-all"
            title="Retirer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </motion.div>

        {/* Touch-only action buttons — always visible on touch devices */}
        <div
          className="absolute bottom-2 left-2 right-2 gap-1.5 z-20 flex [@media(hover:hover)]:hidden"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => watchMutation.mutate({ watched: !item.watched })}
            disabled={watchMutation.isPending}
            className={`flex-1 py-1.5 rounded-lg text-[10px] font-semibold transition-all touch-manipulation backdrop-blur-sm ${
              item.watched
                ? 'bg-[#22c55e]/30 text-[#22c55e] border border-[#22c55e]/40'
                : 'bg-black/50 text-white/80 border border-white/15'
            }`}
          >
            {item.watched ? '✓ Vu' : 'Vu'}
          </button>
          <button
            onClick={() => removeMutation.mutate()}
            disabled={removeMutation.isPending}
            className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#ef4444]/30 text-[#ef4444] border border-[#ef4444]/40 transition-all touch-manipulation shrink-0"
            title="Retirer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3 h-3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <div className="p-2.5 pt-2">
        <p className="text-xs font-semibold text-text-primary line-clamp-1 mb-0.5">{item.title}</p>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-text-muted">{year}</span>
          {item.userRating ? <StarRating rating={item.userRating} /> : null}
        </div>
      </div>
    </motion.div>
  );
}
