import axios from 'axios';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

function getApiKey(): string {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error('TMDB_API_KEY environment variable is not set');
  }
  return apiKey;
}

async function tmdbGet<T>(path: string, params: Record<string, string | number | boolean> = {}): Promise<T> {
  const response = await axios.get<T>(`${TMDB_BASE_URL}${path}`, {
    params: { api_key: getApiKey(), language: 'fr-FR', ...params },
  });
  return response.data;
}

export interface TMDBSearchResult {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
}

export interface TMDBSearchResponse {
  page: number;
  results: TMDBSearchResult[];
  total_pages: number;
  total_results: number;
}

export interface TMDBMovieDetail {
  id: number;
  title: string;
  original_title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  runtime: number | null;
  genres: Array<{ id: number; name: string }>;
  popularity: number;
  tagline: string;
  status: string;
  budget: number;
  revenue: number;
  production_companies: Array<{ id: number; name: string; logo_path: string | null }>;
  spoken_languages: Array<{ iso_639_1: string; name: string }>;
}

export interface TMDBTVDetail {
  id: number;
  name: string;
  original_name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  episode_run_time: number[];
  genres: Array<{ id: number; name: string }>;
  popularity: number;
  tagline: string;
  status: string;
  number_of_seasons: number;
  number_of_episodes: number;
}

export interface TMDBCredits {
  id: number;
  cast: Array<{
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
    order: number;
  }>;
  crew: Array<{
    id: number;
    name: string;
    job: string;
    department: string;
    profile_path: string | null;
  }>;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBGenresResponse {
  genres: TMDBGenre[];
}

export interface TMDBDiscoverResponse {
  page: number;
  results: TMDBSearchResult[];
  total_pages: number;
  total_results: number;
}

const tmdbService = {
  async search(query: string, page = 1): Promise<TMDBSearchResponse> {
    return tmdbGet<TMDBSearchResponse>('/search/multi', { query, page, include_adult: false });
  },

  async trending(mediaType: 'movie' | 'tv' | 'all', timeWindow: 'day' | 'week'): Promise<TMDBDiscoverResponse> {
    return tmdbGet<TMDBDiscoverResponse>(`/trending/${mediaType}/${timeWindow}`);
  },

  async discover(
    mediaType: 'movie' | 'tv',
    params: Record<string, string | number | boolean> = {}
  ): Promise<TMDBDiscoverResponse> {
    return tmdbGet<TMDBDiscoverResponse>(`/discover/${mediaType}`, params);
  },

  async getMovie(id: number): Promise<TMDBMovieDetail> {
    return tmdbGet<TMDBMovieDetail>(`/movie/${id}`);
  },

  async getTv(id: number): Promise<TMDBTVDetail> {
    return tmdbGet<TMDBTVDetail>(`/tv/${id}`);
  },

  async getGenres(mediaType: 'movie' | 'tv'): Promise<TMDBGenresResponse> {
    return tmdbGet<TMDBGenresResponse>(`/genre/${mediaType}/list`);
  },

  async getMovieCredits(id: number): Promise<TMDBCredits> {
    return tmdbGet<TMDBCredits>(`/movie/${id}/credits`);
  },

  async getTvCredits(id: number): Promise<TMDBCredits> {
    return tmdbGet<TMDBCredits>(`/tv/${id}/credits`);
  },

  async getPopular(mediaType: 'movie' | 'tv', page = 1): Promise<TMDBDiscoverResponse> {
    return tmdbGet<TMDBDiscoverResponse>(`/${mediaType}/popular`, { page });
  },

  async getTopRated(mediaType: 'movie' | 'tv', page = 1): Promise<TMDBDiscoverResponse> {
    return tmdbGet<TMDBDiscoverResponse>(`/${mediaType}/top_rated`, { page });
  },

  async getUpcoming(page = 1): Promise<TMDBDiscoverResponse> {
    return tmdbGet<TMDBDiscoverResponse>('/movie/upcoming', { page });
  },
};

export default tmdbService;
