import apiClient from './client';
import { TMDBSearchResult, TMDBMovieDetail, TMDBTVDetail, TMDBGenre, TMDBCredits, PaginatedResponse } from '../types';

export const tmdbApi = {
  search: async (query: string, page = 1): Promise<PaginatedResponse<TMDBSearchResult>> => {
    const { data } = await apiClient.get('/tmdb/search', { params: { query, page } });
    return data;
  },

  trending: async (
    mediaType: 'movie' | 'tv' | 'all' = 'all',
    timeWindow: 'day' | 'week' = 'week'
  ): Promise<PaginatedResponse<TMDBSearchResult>> => {
    const { data } = await apiClient.get(`/tmdb/trending/${mediaType}/${timeWindow}`);
    return data;
  },

  discover: async (
    mediaType: 'movie' | 'tv',
    params: Record<string, string | number | boolean> = {}
  ): Promise<PaginatedResponse<TMDBSearchResult>> => {
    const { data } = await apiClient.get(`/tmdb/discover/${mediaType}`, { params });
    return data;
  },

  getPopular: async (
    mediaType: 'movie' | 'tv',
    page = 1
  ): Promise<PaginatedResponse<TMDBSearchResult>> => {
    const { data } = await apiClient.get(`/tmdb/popular/${mediaType}`, { params: { page } });
    return data;
  },

  getTopRated: async (
    mediaType: 'movie' | 'tv',
    page = 1
  ): Promise<PaginatedResponse<TMDBSearchResult>> => {
    const { data } = await apiClient.get(`/tmdb/top_rated/${mediaType}`, { params: { page } });
    return data;
  },

  getUpcoming: async (page = 1): Promise<PaginatedResponse<TMDBSearchResult>> => {
    const { data } = await apiClient.get('/tmdb/upcoming', { params: { page } });
    return data;
  },

  getMovie: async (id: number): Promise<TMDBMovieDetail & { credits: TMDBCredits }> => {
    const { data } = await apiClient.get(`/tmdb/movie/${id}`);
    return data;
  },

  getTv: async (id: number): Promise<TMDBTVDetail & { credits: TMDBCredits }> => {
    const { data } = await apiClient.get(`/tmdb/tv/${id}`);
    return data;
  },

  getGenres: async (mediaType: 'movie' | 'tv'): Promise<{ genres: TMDBGenre[] }> => {
    const { data } = await apiClient.get(`/tmdb/genres/${mediaType}`);
    return data;
  },
};

export function getTMDBImageUrl(path: string | null | undefined, size: string = 'w500'): string {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function getMediaTitle(item: TMDBSearchResult): string {
  return item.title || item.name || 'Unknown Title';
}

export function getMediaDate(item: TMDBSearchResult): string {
  return item.release_date || item.first_air_date || '';
}

export function getMediaYear(item: TMDBSearchResult): string {
  const date = getMediaDate(item);
  return date ? date.substring(0, 4) : '';
}

export function getMediaType(item: TMDBSearchResult): 'movie' | 'tv' {
  if (item.media_type === 'tv') return 'tv';
  if (item.title) return 'movie';
  return 'tv';
}
