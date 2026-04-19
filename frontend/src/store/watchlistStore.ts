import { create } from 'zustand';
import { WatchlistItem, Folder, FilterState } from '../types';

const defaultFilters: FilterState = {
  genres: [],
  mediaType: 'all',
  watchedStatus: 'all',
  sortBy: 'addedAt',
  sortOrder: 'desc',
  ratingMin: 0,
  ratingMax: 10,
  yearMin: null,
  yearMax: null,
  search: '',
};

interface WatchlistStore {
  items: WatchlistItem[];
  folders: Folder[];
  isSearchOpen: boolean;
  activeItemDetail: WatchlistItem | null;
  activeTMDBDetail: { id: number; mediaType: 'movie' | 'tv' } | null;
  filters: FilterState;

  setItems: (items: WatchlistItem[]) => void;
  setFolders: (folders: Folder[]) => void;
  addItem: (item: WatchlistItem) => void;
  removeItem: (id: string) => void;
  updateItem: (id: string, updates: Partial<WatchlistItem>) => void;
  moveItem: (itemId: string, folderId: string | null) => void;
  reorderItems: (items: WatchlistItem[]) => void;
  addFolder: (folder: Folder) => void;
  removeFolder: (id: string) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  setSearchOpen: (open: boolean) => void;
  setActiveItemDetail: (item: WatchlistItem | null) => void;
  setActiveTMDBDetail: (detail: { id: number; mediaType: 'movie' | 'tv' } | null) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  getFilteredItems: () => WatchlistItem[];
  isInWatchlist: (tmdbId: number, mediaType: 'movie' | 'tv') => boolean;
  getWatchlistItem: (tmdbId: number, mediaType: 'movie' | 'tv') => WatchlistItem | undefined;
}

export const useWatchlistStore = create<WatchlistStore>((set, get) => ({
  items: [],
  folders: [],
  isSearchOpen: false,
  activeItemDetail: null,
  activeTMDBDetail: null,
  filters: defaultFilters,

  setItems: (items) => set({ items }),

  setFolders: (folders) => set({ folders }),

  addItem: (item) =>
    set((state) => ({
      items: [...state.items, item],
    })),

  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((i) => i.id !== id),
    })),

  updateItem: (id, updates) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),

  moveItem: (itemId, folderId) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId ? { ...item, folderId } : item
      ),
    })),

  reorderItems: (items) => set({ items }),

  addFolder: (folder) =>
    set((state) => ({
      folders: [...state.folders, folder],
    })),

  removeFolder: (id) =>
    set((state) => ({
      folders: state.folders.filter((f) => f.id !== id),
      // Move items from deleted folder to root
      items: state.items.map((item) =>
        item.folderId === id ? { ...item, folderId: null } : item
      ),
    })),

  updateFolder: (id, updates) =>
    set((state) => ({
      folders: state.folders.map((folder) =>
        folder.id === id ? { ...folder, ...updates } : folder
      ),
    })),

  setSearchOpen: (open) => set({ isSearchOpen: open }),

  setActiveItemDetail: (item) => set({ activeItemDetail: item }),

  setActiveTMDBDetail: (detail) => set({ activeTMDBDetail: detail }),

  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  resetFilters: () => set({ filters: defaultFilters }),

  getFilteredItems: () => {
    const { items, filters } = get();
    let filtered = [...items];

    // Filter by search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.originalTitle?.toLowerCase().includes(q) ||
          item.overview?.toLowerCase().includes(q)
      );
    }

    // Filter by media type
    if (filters.mediaType !== 'all') {
      filtered = filtered.filter((item) => item.mediaType === filters.mediaType);
    }

    // Filter by watched status
    if (filters.watchedStatus === 'watched') {
      filtered = filtered.filter((item) => item.watched);
    } else if (filters.watchedStatus === 'unwatched') {
      filtered = filtered.filter((item) => !item.watched);
    }

    // Filter by genres
    if (filters.genres.length > 0) {
      filtered = filtered.filter((item) =>
        filters.genres.some((g) => item.genreIds.includes(g))
      );
    }

    // Filter by rating range (user rating or TMDB rating)
    if (filters.ratingMin > 0 || filters.ratingMax < 10) {
      filtered = filtered.filter((item) => {
        const rating = item.userRating ?? (item.voteAverage ? item.voteAverage : null);
        if (rating === null) return true;
        return rating >= filters.ratingMin && rating <= filters.ratingMax;
      });
    }

    // Filter by year range
    if (filters.yearMin || filters.yearMax) {
      filtered = filtered.filter((item) => {
        const year = item.releaseDate ? parseInt(item.releaseDate.substring(0, 4)) : null;
        if (year === null) return true;
        if (filters.yearMin && year < filters.yearMin) return false;
        if (filters.yearMax && year > filters.yearMax) return false;
        return true;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'userRating':
          comparison = (b.userRating ?? 0) - (a.userRating ?? 0);
          break;
        case 'releaseDate':
          comparison = (b.releaseDate ?? '').localeCompare(a.releaseDate ?? '');
          break;
        case 'voteAverage':
          comparison = (b.voteAverage ?? 0) - (a.voteAverage ?? 0);
          break;
        case 'addedAt':
        default:
          comparison = new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
          break;
      }

      return filters.sortOrder === 'asc' ? -comparison : comparison;
    });

    return filtered;
  },

  isInWatchlist: (tmdbId, mediaType) => {
    const { items } = get();
    return items.some((item) => item.tmdbId === tmdbId && item.mediaType === mediaType);
  },

  getWatchlistItem: (tmdbId, mediaType) => {
    const { items } = get();
    return items.find((item) => item.tmdbId === tmdbId && item.mediaType === mediaType);
  },
}));
