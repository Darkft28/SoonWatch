import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useWatchlistStore } from '../store/watchlistStore';
import { foldersApi } from '../api/folders';
import { watchlistApi } from '../api/watchlist';
import WatchlistGrid from '../components/watchlist/WatchlistGrid';
import CreateFolderModal from '../components/watchlist/CreateFolderModal';
import { useToast } from '../hooks/useToast';

export default function FolderPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const navigate = useNavigate();
  const { folders, items, removeFolder, updateFolder, updateItem } = useWatchlistStore();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [showCreateSubfolder, setShowCreateSubfolder] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');

  const folder = folders.find((f) => f.id === folderId);
  const folderItems = items.filter((item) => item.folderId === folderId);
  const watchedCount = folderItems.filter((i) => i.watched).length;

  const deleteFolderMutation = useMutation({
    mutationFn: foldersApi.remove,
    onSuccess: () => {
      removeFolder(folderId!);
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      toast.success('Dossier supprimé');
      navigate('/watchlist');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      foldersApi.update(id, { name }),
    onSuccess: (updated) => {
      updateFolder(folderId!, { name: updated.name });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      toast.success('Dossier renommé');
      setIsEditingName(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const removeAllMutation = useMutation({
    mutationFn: async () => {
      for (const item of folderItems) {
        await watchlistApi.update(item.id, { folderId: null });
      }
    },
    onSuccess: () => {
      folderItems.forEach((item) => {
        updateItem(item.id, { folderId: null });
      });
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      toast.success('Tous les titres ont été retirés du dossier');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (!folder) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-text-muted mb-4">Dossier introuvable</p>
          <button
            onClick={() => navigate('/watchlist')}
            className="text-sm text-accent hover:text-accent-light transition-colors"
          >
            Retour à ma liste
          </button>
        </div>
      </div>
    );
  }

  const handleRename = () => {
    if (!editedName.trim() || editedName === folder.name) {
      setIsEditingName(false);
      return;
    }
    renameMutation.mutate({ id: folderId!, name: editedName.trim() });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 sm:px-6 py-4 sm:py-5 border-b border-white/5">
        {/* Top section: title + actions */}
        <div className="flex items-start justify-between gap-3">
          {/* Left: back + icon + name */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => navigate('/watchlist')}
              className="w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-text-muted hover:text-text-secondary transition-all shrink-0 touch-manipulation"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${folder.color}33`, border: `1px solid ${folder.color}66` }}
            >
              <span className="text-lg sm:text-xl">{folder.icon}</span>
            </div>

            <div className="min-w-0">
              {isEditingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRename();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    autoFocus
                    onBlur={handleRename}
                    className="text-base sm:text-lg font-bold bg-white/8 border border-accent/40 rounded-lg px-2 py-0.5 text-text-primary outline-none w-36 sm:w-auto"
                  />
                </form>
              ) : (
                <button
                  className="text-base sm:text-lg font-bold text-text-primary hover:text-accent transition-colors text-left truncate max-w-[140px] sm:max-w-none block"
                  onClick={() => {
                    setEditedName(folder.name);
                    setIsEditingName(true);
                  }}
                  title="Cliquer pour renommer"
                >
                  {folder.name}
                </button>
              )}
              <p className="text-xs text-text-muted mt-0.5">
                {folderItems.length} titre{folderItems.length !== 1 ? 's' : ''}
                {watchedCount > 0 && ` · ${watchedCount} vu${watchedCount !== 1 ? 's' : ''}`}
              </p>
            </div>
          </div>

          {/* Right: action buttons — scrollable row on mobile */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setShowCreateSubfolder(true)}
              className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl bg-white/5 hover:bg-white/8 border border-white/8 text-xs font-medium text-text-muted hover:text-accent hover:border-accent/30 transition-all flex items-center gap-1 sm:gap-1.5 shrink-0 min-h-[36px] touch-manipulation"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 shrink-0">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span className="hidden sm:inline">Sous-dossier</span>
            </button>

            {folderItems.length > 0 && (
              <button
                onClick={() => {
                  if (window.confirm('Retirer tous les titres de ce dossier ?')) {
                    removeAllMutation.mutate();
                  }
                }}
                className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl bg-white/5 hover:bg-white/8 border border-white/8 text-xs font-medium text-text-muted hover:text-[#f59e0b] hover:border-[#f59e0b]/30 transition-all shrink-0 min-h-[36px] touch-manipulation"
              >
                Vider
              </button>
            )}

            <button
              onClick={() => {
                if (
                  window.confirm(
                    `Supprimer le dossier "${folder.name}" ? Les titres seront déplacés à la racine.`
                  )
                ) {
                  deleteFolderMutation.mutate(folderId!);
                }
              }}
              disabled={deleteFolderMutation.isPending}
              className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/20 text-xs font-medium text-[#ef4444]/70 hover:text-[#ef4444] transition-all shrink-0 min-h-[36px] touch-manipulation"
            >
              Supprimer
            </button>
          </div>
        </div>

        {folderItems.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-[10px] text-text-muted mb-1.5">
              <span>Progression</span>
              <span>{Math.round((watchedCount / folderItems.length) * 100)}%</span>
            </div>
            <div className="h-1 bg-white/8 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: folder.color }}
                initial={{ width: 0 }}
                animate={{ width: `${(watchedCount / folderItems.length) * 100}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 sm:px-6 pt-5 pb-6">
        <WatchlistGrid items={folderItems} folders={[]} folderId={folderId} />
      </div>

      <AnimatePresence>
        {showCreateSubfolder && (
          <CreateFolderModal
            parentId={folderId}
            onClose={() => setShowCreateSubfolder(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
