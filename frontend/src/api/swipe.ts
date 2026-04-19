import apiClient from './client';

export type SwipeAction = 'LIKED' | 'PASSED';

export interface SwipePayload {
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  action: SwipeAction;
}

export interface PassedEntry {
  tmdbId: number;
  mediaType: 'movie' | 'tv';
}

export const swipeApi = {
  swipe: async (payload: SwipePayload): Promise<void> => {
    await apiClient.post('/swipe', payload);
  },

  getPassed: async (): Promise<{ passed: PassedEntry[] }> => {
    const { data } = await apiClient.get<{ passed: PassedEntry[] }>('/swipe/passed');
    return data;
  },

  deletePassed: async (tmdbId: number, mediaType: 'movie' | 'tv'): Promise<void> => {
    await apiClient.delete(`/swipe/${tmdbId}/${mediaType}`);
  },
};
