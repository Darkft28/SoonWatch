import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDroppable } from '@dnd-kit/core';
import { Folder } from '../../types';
import { useWatchlistStore } from '../../store/watchlistStore';

interface FolderCardProps {
  folder: Folder;
}

export default function FolderCard({ folder }: FolderCardProps) {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const { items } = useWatchlistStore();

  const { isOver, setNodeRef } = useDroppable({
    id: `folder-drop-${folder.id}`,
    data: { type: 'folder', folderId: folder.id },
  });

  const folderItems = items.filter((item) => item.folderId === folder.id);
  const itemCount = folderItems.length;
  const watchedCount = folderItems.filter((i) => i.watched).length;
  const previewPosters = folderItems
    .filter((i) => i.posterPath)
    .slice(0, 3)
    .map((i) => `https://image.tmdb.org/t/p/w92${i.posterPath}`);

  return (
    <div
      ref={setNodeRef}
      className={`group relative bg-[#14141f] rounded-2xl overflow-hidden border transition-all cursor-pointer select-none ${
        isOver
          ? 'border-accent/60 shadow-glow-md bg-accent/5'
          : 'border-white/5 hover:border-white/12 card-glow'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigate(`/folder/${folder.id}`)}
    >
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ backgroundColor: folder.color }}
      />

      {isOver && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 flex items-center justify-center bg-accent/10 z-10 pointer-events-none"
        >
          <div className="bg-accent/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-glow-sm">
            Déposer ici
          </div>
        </motion.div>
      )}

      <div className="h-28 relative overflow-hidden bg-[#10101a]">
        {previewPosters.length > 0 ? (
          <div className="absolute inset-0 flex">
            {previewPosters.map((url, i) => (
              <div
                key={i}
                className="flex-1 overflow-hidden relative"
                style={{
                  marginLeft: i > 0 ? '-8px' : 0,
                  filter: i > 0 ? 'brightness(0.7)' : 'brightness(0.9)',
                  zIndex: previewPosters.length - i,
                }}
              >
                <img
                  src={url}
                  alt=""
                  className="w-full h-full object-cover"
                  style={{ transform: isHovered ? 'scale(1.05)' : 'scale(1)', transition: 'transform 0.3s ease' }}
                />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-[#14141f] via-transparent to-transparent" />
          </div>
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${folder.color}22 0%, transparent 70%)`,
            }}
          >
            <span className="text-5xl opacity-30">{folder.icon}</span>
          </div>
        )}

        <div className="absolute top-3 left-3 w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${folder.color}33`, border: `1px solid ${folder.color}66` }}
        >
          <span className="text-lg leading-none">{folder.icon}</span>
        </div>
      </div>

      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-text-primary line-clamp-1 mb-0.5">
              {folder.name}
            </p>
            <p className="text-xs text-text-muted">
              {itemCount === 0
                ? 'Vide'
                : `${itemCount} titre${itemCount !== 1 ? 's' : ''}`}
              {watchedCount > 0 && ` · ${watchedCount} vu${watchedCount !== 1 ? 's' : ''}`}
            </p>
          </div>

          {itemCount > 0 && (
            <div className="relative w-8 h-8 shrink-0">
              <svg viewBox="0 0 32 32" className="w-8 h-8 -rotate-90">
                <circle
                  cx="16" cy="16" r="12"
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="3"
                />
                <circle
                  cx="16" cy="16" r="12"
                  fill="none"
                  stroke={folder.color}
                  strokeWidth="3"
                  strokeDasharray={`${2 * Math.PI * 12}`}
                  strokeDashoffset={`${2 * Math.PI * 12 * (1 - watchedCount / itemCount)}`}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 0.4s ease' }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-text-muted">
                {Math.round((watchedCount / itemCount) * 100)}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
