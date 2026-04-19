export interface WatchlistItem {
  id: string;
  folderId: string | null;
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  title: string;
  originalTitle: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  overview: string | null;
  releaseDate: string | null;
  voteAverage: number | null;
  voteCount: number | null;
  genreIds: number[];
  genreNames: string[];
  runtime: number | null;
  popularity: number | null;
  position: number;
  watched: boolean;
  watchedAt: string | null;
  userRating: number | null;
  userNotes: string | null;
  priority: 'low' | 'medium' | 'high' | null;
  addedAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  children: Folder[];
  position: number;
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
  _count?: { items: number };
}

export interface FilterState {
  genres: number[];
  mediaType: 'all' | 'movie' | 'tv';
  watchedStatus: 'all' | 'watched' | 'unwatched';
  sortBy: 'addedAt' | 'title' | 'userRating' | 'releaseDate' | 'voteAverage';
  sortOrder: 'asc' | 'desc';
  ratingMin: number;
  ratingMax: number;
  yearMin: number | null;
  yearMax: number | null;
  search: string;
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

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface TMDBCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TMDBCredits {
  cast: TMDBCastMember[];
  crew: TMDBCrewMember[];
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
  credits?: TMDBCredits;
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
  credits?: TMDBCredits;
}

export type TMDBDetail = (TMDBMovieDetail | TMDBTVDetail) & { credits?: TMDBCredits };

export interface PaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}
