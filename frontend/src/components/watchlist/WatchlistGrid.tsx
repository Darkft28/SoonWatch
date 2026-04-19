import {
  SortableContext,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { WatchlistItem, Folder } from '../../types';
import WatchlistCard from './WatchlistCard';
import FolderCard from './FolderCard';
import { AnimatePresence, motion } from 'framer-motion';

interface WatchlistGridProps {
  items: WatchlistItem[];
  folders: Folder[];
  folderId?: string;
}

export default function WatchlistGrid({ items, folders, folderId }: WatchlistGridProps) {
  const sortableIds = items.map((i) => i.id);

  if (items.length === 0 && folders.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-24 text-center"
      >
        <div className="w-20 h-20 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mb-5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-9 h-9 text-accent/60">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 0 1-1.125-1.125M3.375 19.5h1.5C5.496 19.5 6 18.996 6 18.375m-3.75.125V11.25a1.875 1.875 0 0 1 1.875-1.875h15a1.875 1.875 0 0 1 1.875 1.875v6.125m0 1.5v.125M3.375 19.5h17.25" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">Votre liste est vide</h3>
        <p className="text-sm text-text-muted max-w-xs">
          Recherchez des films et séries pour les ajouter à votre liste
        </p>
      </motion.div>
    );
  }

  return (
    <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2 sm:gap-3">
        <AnimatePresence>
          {!folderId &&
            folders.map((folder) => (
              <motion.div
                key={`folder-${folder.id}`}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <FolderCard folder={folder} />
              </motion.div>
            ))}
        </AnimatePresence>

        <AnimatePresence>
          {items.map((item) => (
            <WatchlistCard key={item.id} item={item} />
          ))}
        </AnimatePresence>
      </div>
    </SortableContext>
  );
}
