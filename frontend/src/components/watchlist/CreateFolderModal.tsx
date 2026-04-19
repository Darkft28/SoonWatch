import { useState } from 'react';
import { motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { foldersApi } from '../../api/folders';
import { useWatchlistStore } from '../../store/watchlistStore';
import { useToast } from '../../hooks/useToast';

interface CreateFolderModalProps {
  onClose: () => void;
  parentId?: string | null;
}

const PRESET_COLORS = [
  '#7c5cfc', '#a78bfa', '#818cf8',
  '#38bdf8', '#34d399', '#22c55e',
  '#f59e0b', '#ef4444', '#f472b6',
  '#e879f9', '#fb923c', '#64748b',
];

const PRESET_ICONS = [
  '📁', '🎬', '📽️', '🎭', '🎪', '🌟',
  '🏆', '❤️', '🔥', '⭐', '🎯', '🎮',
  '🌙', '☀️', '🌈', '💎', '🚀', '🎵',
];

export default function CreateFolderModal({ onClose, parentId = null }: CreateFolderModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#7c5cfc');
  const [icon, setIcon] = useState('📁');
  const { addFolder } = useWatchlistStore();
  const queryClient = useQueryClient();
  const toast = useToast();

  const createMutation = useMutation({
    mutationFn: foldersApi.create,
    onSuccess: (folder) => {
      addFolder(folder);
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      toast.success(`Dossier "${folder.name}" créé`);
      onClose();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createMutation.mutate({ name: name.trim(), parentId, color, icon });
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative z-10 w-full sm:max-w-sm bg-[#1c1c2e] border border-white/8 rounded-t-2xl sm:rounded-2xl shadow-modal overflow-hidden"
        style={{ maxHeight: '92dvh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0 shrink-0">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        <div className="px-5 py-4 border-b border-white/6 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-primary">Nouveau Dossier</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg text-text-muted hover:text-text-secondary hover:bg-white/8 transition-all touch-manipulation"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto" style={{ maxHeight: 'calc(92dvh - 80px)' }}>
          {/* Aperçu */}
          <div className="flex items-center gap-3 p-3 bg-white/3 rounded-xl border border-white/5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${color}33`, border: `1px solid ${color}66` }}
            >
              <span className="text-xl">{icon}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-text-primary">{name || 'Nom du dossier'}</p>
              <p className="text-xs text-text-muted">0 titre</p>
            </div>
          </div>

          {/* Nom */}
          <div>
            <label className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-2">
              Nom
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mon dossier..."
              autoFocus
              maxLength={50}
              className="w-full bg-white/5 border border-white/8 focus:border-accent/50 rounded-xl px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors"
            />
          </div>

          {/* Icône */}
          <div>
            <label className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-2">
              Icône
            </label>
            <div className="grid grid-cols-9 gap-1.5">
              {PRESET_ICONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setIcon(emoji)}
                  className={`w-full aspect-square flex items-center justify-center rounded-lg text-base transition-all touch-manipulation min-h-[36px] ${
                    icon === emoji
                      ? 'bg-accent/20 ring-1 ring-accent/50 scale-110'
                      : 'hover:bg-white/8 active:bg-white/8'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Couleur */}
          <div>
            <label className="text-[10px] font-semibold text-text-muted uppercase tracking-widest block mb-2">
              Couleur
            </label>
            <div className="flex flex-wrap gap-2.5">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-9 h-9 sm:w-7 sm:h-7 rounded-lg transition-all touch-manipulation ${
                    color === c ? 'scale-110 ring-2 ring-white/30 ring-offset-1 ring-offset-[#1c1c2e]' : 'hover:scale-105 active:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl text-sm font-medium text-text-muted hover:text-text-secondary bg-white/5 hover:bg-white/8 transition-all touch-manipulation min-h-[44px]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={!name.trim() || createMutation.isPending}
              className="flex-1 py-3 rounded-xl text-sm font-semibold text-white bg-accent hover:bg-accent-light disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-glow-sm touch-manipulation min-h-[44px]"
            >
              {createMutation.isPending ? 'Création...' : 'Créer'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>,
    document.body
  );
}
