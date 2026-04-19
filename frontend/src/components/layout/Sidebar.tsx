import { useState } from 'react';
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDroppable } from '@dnd-kit/core';
import { useWatchlistStore } from '../../store/watchlistStore';
import { useAppDnd } from '../dnd/AppDndContext';
import { Folder } from '../../types';
import CreateFolderModal from '../watchlist/CreateFolderModal';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { foldersApi } from '../../api/folders';
import { useToast } from '../../hooks/useToast';

interface SidebarProps {
  onClose?: () => void;
  collapsed?: boolean;
  onCollapseToggle?: () => void;
}

function FolderTreeItem({ folder, depth = 0, onClose }: { folder: Folder; depth?: number; onClose?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const hasChildren = folder.children && folder.children.length > 0;
  const itemCount = folder._count?.items ?? 0;
  const navigate = useNavigate();
  const { removeFolder } = useWatchlistStore();
  const { activeDragItem } = useAppDnd();
  const queryClient = useQueryClient();
  const toast = useToast();

  const { isOver, setNodeRef } = useDroppable({
    id: `sidebar-folder-${folder.id}`,
    data: { type: 'folder', folderId: folder.id },
  });

  const isDragging = !!activeDragItem;

  const deleteMutation = useMutation({
    mutationFn: foldersApi.remove,
    onSuccess: () => {
      removeFolder(folder.id);
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
      toast.success(`Dossier "${folder.name}" supprimé`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <div ref={setNodeRef}>
      <div
        className={`group relative flex items-center gap-2 py-1.5 rounded-lg cursor-pointer transition-all ${
          isOver
            ? 'bg-accent/15 border border-accent/40 px-3'
            : isDragging
            ? 'bg-white/3 border border-white/10 hover:border-accent/30 hover:bg-accent/8 px-3'
            : 'hover:bg-white/5 border border-transparent px-3'
        }`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
        onClick={() => {
          navigate(`/folder/${folder.id}`);
          onClose?.();
          if (hasChildren) setExpanded(!expanded);
        }}
      >
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="w-4 h-4 flex items-center justify-center text-text-muted hover:text-text-secondary transition-colors shrink-0"
          >
            <motion.span
              animate={{ rotate: expanded ? 90 : 0 }}
              transition={{ duration: 0.15 }}
              className="text-xs"
            >
              ▶
            </motion.span>
          </button>
        )}
        {!hasChildren && <div className="w-4 shrink-0" />}

        <div
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: folder.color }}
        />

        <span className="text-sm mr-0.5">{folder.icon}</span>
        <NavLink
          to={`/folder/${folder.id}`}
          className={({ isActive }) =>
            `flex-1 text-sm font-medium truncate transition-colors ${
              isActive ? 'text-accent' : isOver ? 'text-accent/80' : 'text-text-secondary hover:text-text-primary'
            }`
          }
          onClick={(e) => {
            e.stopPropagation();
            onClose?.();
          }}
        >
          {folder.name}
        </NavLink>

        {isOver && (
          <span className="text-[10px] font-semibold text-accent shrink-0">Déposer</span>
        )}

        {!isOver && itemCount > 0 && (
          <span className="text-xs text-text-muted bg-white/5 px-1.5 py-0.5 rounded-full shrink-0">
            {itemCount}
          </span>
        )}

        <AnimatePresence>
          {showActions && !isDragging && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.1 }}
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm(`Supprimer le dossier "${folder.name}" ?`)) {
                  deleteMutation.mutate(folder.id);
                }
              }}
              className="w-5 h-5 flex items-center justify-center rounded text-text-muted hover:text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors shrink-0"
              title="Supprimer le dossier"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5ZM11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H2.506a.58.58 0 0 0-.01 0H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66H14.5a.5.5 0 0 0 0-1h-.995a.59.59 0 0 0-.01 0H11Z" />
              </svg>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {expanded && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            {folder.children.map((child) => (
              <FolderTreeItem key={child.id} folder={child} depth={depth + 1} onClose={onClose} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CollapsedFolderIcon({ folder, onClose }: { folder: Folder; onClose?: () => void }) {
  const { activeDragItem } = useAppDnd();
  const isDragging = !!activeDragItem;

  const { isOver, setNodeRef } = useDroppable({
    id: `sidebar-folder-${folder.id}`,
    data: { type: 'folder', folderId: folder.id },
  });

  return (
    <div
      ref={setNodeRef}
      className={`w-9 h-9 rounded-lg transition-all flex items-center justify-center relative ${
        isOver
          ? 'bg-accent/20 ring-2 ring-accent/50 scale-110'
          : isDragging
          ? 'ring-1 ring-white/10 hover:ring-accent/30 hover:bg-accent/10'
          : 'hover:bg-white/5'
      }`}
      title={folder.name}
    >
      <NavLink
        to={`/folder/${folder.id}`}
        onClick={onClose}
        className="w-full h-full flex items-center justify-center"
      >
        <span className="text-base">{folder.icon}</span>
      </NavLink>
      {isOver && (
        <div className="absolute inset-0 rounded-lg border-2 border-accent/60 pointer-events-none" />
      )}
    </div>
  );
}

function RootDropTarget({ children, collapsed }: { children: React.ReactNode; collapsed: boolean }) {
  const { activeDragItem } = useAppDnd();
  const { isOver, setNodeRef } = useDroppable({
    id: 'root-watchlist',
    data: { type: 'root' },
  });

  const isDragging = !!activeDragItem && !!activeDragItem.folderId;
  if (!isDragging) return <>{children}</>;

  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl transition-all ${isOver ? (collapsed ? 'bg-accent/20 ring-2 ring-accent/50' : 'bg-accent/10 ring-1 ring-accent/40') : ''}`}
    >
      {children}
    </div>
  );
}

export default function Sidebar({ onClose, collapsed = false, onCollapseToggle }: SidebarProps) {
  const { folders } = useWatchlistStore();
  const [showCreateFolder, setShowCreateFolder] = useState(false);

  const navItems = [
    {
      to: '/watchlist',
      label: 'Ma Liste',
      icon: (
        // Solar: bookmark-minimalistic-outline
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 shrink-0">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V6.2c0-1.12 0-1.68-.218-2.108a2 2 0 0 0-.874-.874C17.48 3 16.92 3 15.8 3H8.2c-1.12 0-1.68 0-2.108.218a2 2 0 0 0-.874.874C5 4.52 5 5.08 5 6.2V21l7-3 7 3Z" />
        </svg>
      ),
    },
    {
      to: '/discover',
      label: 'Découvrir',
      icon: (
        // Solar: compass-outline
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 shrink-0">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" strokeLinejoin="round" d="m14.5 9.5-5 2-2 5 5-2 2-5Z" />
          <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      to: '/pour-toi',
      label: 'Pour toi',
      icon: (
        // Cards / swipe icon
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5 shrink-0">
          <rect x="4" y="6" width="14" height="10" rx="2" />
          <path strokeLinecap="round" d="M7 19h10" opacity="0.5" />
          <path strokeLinecap="round" d="M9 22h6" opacity="0.3" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 10l2 2 4-4" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <aside className="w-full h-full flex flex-col bg-[#10101a] border-r border-white/5 overflow-hidden">

        {/* Logo header */}
        <div className={`py-5 border-b border-white/5 shrink-0 ${collapsed ? 'px-2' : 'px-5'}`}>
          <div className={`flex items-center ${collapsed ? 'flex-col gap-2 justify-center' : 'gap-2.5'}`}>
            <div className="w-8 h-8 rounded-xl bg-accent flex items-center justify-center shadow-glow-sm shrink-0">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4.5 h-4.5 text-white">
                <path fillRule="evenodd" clipRule="evenodd" d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6zm3 0h2v2H6V6zm0 4h2v2H6v-2zm0 4h2v2H6v-2zM18 6h-2v2h2V6zm-2 4h2v2h-2v-2zm0 4h2v2h-2v-2zM9 7.5v9l7-4.5-7-4.5z" />
              </svg>
            </div>

            {collapsed ? (
              onCollapseToggle && (
                <button
                  onClick={onCollapseToggle}
                  className="hidden md:flex w-7 h-7 items-center justify-center rounded-lg text-text-muted hover:text-text-secondary hover:bg-white/8 transition-all shrink-0"
                  aria-label="Développer"
                  title="Développer la barre latérale"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )
            ) : (
              <>
                <div className="flex-1 min-w-0">
                  <span className="text-base font-bold text-text-primary tracking-tight">SoonWatch</span>
                  <div className="text-[10px] text-text-muted font-medium tracking-widest uppercase">Ma Cinémathèque</div>
                </div>

                {/* Mobile close */}
                {onClose && (
                  <button
                    onClick={onClose}
                    className="md:hidden w-7 h-7 flex items-center justify-center rounded-lg text-text-muted hover:text-text-secondary hover:bg-white/8 transition-all shrink-0"
                    aria-label="Fermer le menu"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                )}

                {/* Desktop collapse */}
                {onCollapseToggle && (
                  <button
                    onClick={onCollapseToggle}
                    className="hidden md:flex w-7 h-7 items-center justify-center rounded-lg text-text-muted hover:text-text-secondary hover:bg-white/8 transition-all shrink-0"
                    aria-label="Réduire"
                    title="Réduire la barre latérale"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className={`py-4 border-b border-white/5 shrink-0 ${collapsed ? 'px-2' : 'px-3'}`}>
          {navItems.map(({ to, label, icon }) => {
            const isRoot = to === '/watchlist';
            const link = (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `flex items-center py-2.5 rounded-xl mb-1 text-sm font-medium transition-all group ${
                    collapsed
                      ? `justify-center px-2 ${isActive ? 'bg-accent/15 text-accent' : 'text-text-secondary hover:text-text-primary hover:bg-white/5'}`
                      : `gap-3 px-3 ${isActive ? 'bg-accent/15 text-accent border-l-2 border-accent pl-[10px]' : 'text-text-secondary hover:text-text-primary hover:bg-white/5'}`
                  }`
                }
              >
                <span className="opacity-80 group-[.active]:opacity-100">{icon}</span>
                {!collapsed && label}
              </NavLink>
            );
            return isRoot ? (
              <RootDropTarget key={to} collapsed={collapsed}>{link}</RootDropTarget>
            ) : link;
          })}
        </nav>

        {/* Dossiers */}
        <div className="flex-1 overflow-y-auto py-3">
          {collapsed ? (
            <div className="flex flex-col items-center gap-1 px-2">
              {folders.map((folder) => (
                <CollapsedFolderIcon key={folder.id} folder={folder} onClose={onClose} />
              ))}
              <button
                onClick={() => setShowCreateFolder(true)}
                title="Nouveau dossier"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-text-muted hover:text-accent hover:bg-accent/10 transition-all mt-1"
              >
                <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
                  <path d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2Z" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="px-3">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-[10px] font-semibold text-text-muted uppercase tracking-widest">Dossiers</span>
                <button
                  onClick={() => setShowCreateFolder(true)}
                  className="w-5 h-5 flex items-center justify-center rounded text-text-muted hover:text-accent hover:bg-accent/10 transition-colors"
                  title="Nouveau dossier"
                >
                  <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                    <path d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2Z" />
                  </svg>
                </button>
              </div>

              {folders.length === 0 ? (
                <button
                  onClick={() => setShowCreateFolder(true)}
                  className="w-full text-left px-3 py-2 rounded-lg border border-dashed border-white/10 text-xs text-text-muted hover:border-accent/40 hover:text-accent/60 transition-all"
                >
                  + Créer votre premier dossier
                </button>
              ) : (
                <div className="space-y-0.5">
                  {folders.map((folder) => (
                    <FolderTreeItem key={folder.id} folder={folder} onClose={onClose} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {!collapsed && (
          <div className="border-t border-white/5 shrink-0 px-4 py-3">
            <p className="text-[10px] text-text-muted text-center">Propulsé par TMDB</p>
          </div>
        )}
      </aside>

      <AnimatePresence>
        {showCreateFolder && (
          <CreateFolderModal onClose={() => setShowCreateFolder(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
