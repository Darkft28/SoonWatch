import apiClient from './client';
import { WatchlistItem } from '../types';

export interface AddToWatchlistPayload {
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  title: string;
  originalTitle?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  overview?: string;
  releaseDate?: string;
  voteAverage?: number;
  voteCount?: number;
  genreIds?: number[];
  genreNames?: string[];
  runtime?: number;
  popularity?: number;
  folderId?: string | null;
  priority?: 'low' | 'medium' | 'high' | null;
}

export interface UpdateWatchlistPayload {
  watched?: boolean;
  userRating?: number | null;
  userNotes?: string | null;
  priority?: 'low' | 'medium' | 'high' | null;
  folderId?: string | null;
  position?: number;
}

export const watchlistApi = {
  getAll: async (): Promise<WatchlistItem[]> => {
    const { data } = await apiClient.get<WatchlistItem[]>('/watchlist');
    return data;
  },

  getById: async (id: string): Promise<WatchlistItem> => {
    const { data } = await apiClient.get<WatchlistItem>(`/watchlist/${id}`);
    return data;
  },

  add: async (payload: AddToWatchlistPayload): Promise<WatchlistItem> => {
    const { data } = await apiClient.post<WatchlistItem>('/watchlist', payload);
    return data;
  },

  update: async (id: string, payload: UpdateWatchlistPayload): Promise<WatchlistItem> => {
    const { data } = await apiClient.patch<WatchlistItem>(`/watchlist/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/watchlist/${id}`);
  },

  reorder: async (items: Array<{ id: string; position: number }>): Promise<void> => {
    await apiClient.post('/watchlist/reorder', { items });
  },
};
