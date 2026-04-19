import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  pointerWithin,
  closestCenter,
  DragOverlay,
} from '@dnd-kit/core';
import type { CollisionDetection } from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { WatchlistItem } from '../../types';
import { watchlistApi } from '../../api/watchlist';
import { useWatchlistStore } from '../../store/watchlistStore';
import { useToast } from '../../hooks/useToast';
import { getTMDBImageUrl } from '../../api/tmdb';

// Prioritise folder droppables (pointer-within), fall back to closestCenter for sortable reorder
const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    const folderHit = pointerCollisions.find(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (c) => (c.data?.droppableContainer as any)?.data?.current?.type === 'folder'
    );
    if (folderHit) return [folderHit];
    return pointerCollisions;
  }
  return closestCenter(args);
};

interface AppDndValue {
  activeDragItem: WatchlistItem | null;
}

const AppDndCtx = createContext<AppDndValue>({ activeDragItem: null });

export function useAppDnd() {
  return useContext(AppDndCtx);
}

// Simple visual card for the drag overlay — no DnD hooks inside
function OverlayCard({ item }: { item: WatchlistItem }) {
  const posterUrl = getTMDBImageUrl(item.posterPath, 'w342');
  return (
    <div className="w-32 pointer-events-none">
      <div className="bg-[#14141f] rounded-2xl overflow-hidden border-2 border-accent/60 shadow-glow-md rotate-1 scale-105">
        <div className="poster-ratio relative overflow-hidden bg-[#10101a]">
          {posterUrl ? (
            <img src={posterUrl} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent/20 to-[#08080f]">
              <span className="text-3xl font-black text-white/20">{item.title[0]}</span>
            </div>
          )}
        </div>
        <div className="p-2.5 pt-2">
          <p className="text-xs font-semibold text-text-primary line-clamp-1">{item.title}</p>
        </div>
      </div>
    </div>
  );
}

export function AppDndContext({ children }: { children: ReactNode }) {
  const { items, reorderItems, moveItem } = useWatchlistStore();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [activeDragItem, setActiveDragItem] = useState<WatchlistItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const reorderMutation = useMutation({
    mutationFn: watchlistApi.reorder,
    onError: (err: Error) => toast.error("Impossible de sauvegarder l'ordre : " + err.message),
  });

  const moveMutation = useMutation({
    mutationFn: ({ id, fId }: { id: string; fId: string | null }) =>
      watchlistApi.update(id, { folderId: fId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
    },
    onError: (err: Error) => toast.error('Impossible de déplacer : ' + err.message),
  });

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const dragged = items.find((i) => i.id === event.active.id);
      setActiveDragItem(dragged ?? null);
      document.body.classList.add('dragging');
    },
    [items]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      document.body.classList.remove('dragging');
      setActiveDragItem(null);

      const { active, over } = event;
      if (!over) return;

      const activeItem = items.find((i) => i.id === active.id);
      if (!activeItem) return;

      const overData = over.data?.current as { type?: string; folderId?: string } | undefined;

      // Drop on a folder
      if (overData?.type === 'folder' && overData.folderId) {
        if (activeItem.folderId === overData.folderId) return;
        moveItem(activeItem.id, overData.folderId);
        moveMutation.mutate({ id: activeItem.id, fId: overData.folderId });
        toast.success('Déplacé dans le dossier');
        return;
      }

      // Drop on root ("Ma Liste")
      if (overData?.type === 'root') {
        if (activeItem.folderId === null) return;
        moveItem(activeItem.id, null);
        moveMutation.mutate({ id: activeItem.id, fId: null });
        toast.success('Retiré du dossier');
        return;
      }

      // Reorder within same context
      if (active.id !== over.id) {
        const contextItems = items.filter((i) => i.folderId === activeItem.folderId);
        const oldIndex = contextItems.findIndex((i) => i.id === active.id);
        const newIndex = contextItems.findIndex((i) => i.id === over.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(contextItems, oldIndex, newIndex).map((item, idx) => ({
          ...item,
          position: idx,
        }));

        reorderItems(reordered);
        reorderMutation.mutate(reordered.map((item) => ({ id: item.id, position: item.position })));
      }
    },
    [items, moveItem, reorderItems, moveMutation, reorderMutation, toast]
  );

  return (
    <AppDndCtx.Provider value={{ activeDragItem }}>
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {children}
        <DragOverlay dropAnimation={{ duration: 160, easing: 'ease' }}>
          {activeDragItem ? <OverlayCard item={activeDragItem} /> : null}
        </DragOverlay>
      </DndContext>
    </AppDndCtx.Provider>
  );
}
