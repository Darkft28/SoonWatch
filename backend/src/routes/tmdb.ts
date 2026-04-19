import { Router, Request, Response, NextFunction } from 'express';
import tmdbService from '../services/tmdb.service';

const router = Router();

// Search
router.get('/search', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { query, page } = req.query;
    if (!query || typeof query !== 'string') {
      res.status(400).json({ error: 'query parameter is required' });
      return;
    }
    const results = await tmdbService.search(query, page ? parseInt(page as string) : 1);
    res.json(results);
  } catch (err) {
    next(err);
  }
});

// Trending
router.get('/trending/:mediaType/:timeWindow', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mediaType, timeWindow } = req.params;
    if (!['movie', 'tv', 'all'].includes(mediaType)) {
      res.status(400).json({ error: 'Invalid mediaType' });
      return;
    }
    if (!['day', 'week'].includes(timeWindow)) {
      res.status(400).json({ error: 'Invalid timeWindow' });
      return;
    }
    const results = await tmdbService.trending(
      mediaType as 'movie' | 'tv' | 'all',
      timeWindow as 'day' | 'week'
    );
    res.json(results);
  } catch (err) {
    next(err);
  }
});

// Discover
router.get('/discover/:mediaType', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mediaType } = req.params;
    if (!['movie', 'tv'].includes(mediaType)) {
      res.status(400).json({ error: 'Invalid mediaType' });
      return;
    }
    const { page, sort_by, with_genres, 'vote_average.gte': voteGte, 'primary_release_date.gte': dateGte } = req.query;
    const params: Record<string, string | number | boolean> = {};
    if (page) params.page = parseInt(page as string);
    if (sort_by) params.sort_by = sort_by as string;
    if (with_genres) params.with_genres = with_genres as string;
    if (voteGte) params['vote_average.gte'] = parseFloat(voteGte as string);
    if (dateGte) params['primary_release_date.gte'] = dateGte as string;

    const results = await tmdbService.discover(mediaType as 'movie' | 'tv', params);
    res.json(results);
  } catch (err) {
    next(err);
  }
});

// Popular
router.get('/popular/:mediaType', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mediaType } = req.params;
    if (!['movie', 'tv'].includes(mediaType)) {
      res.status(400).json({ error: 'Invalid mediaType' });
      return;
    }
    const { page } = req.query;
    const results = await tmdbService.getPopular(
      mediaType as 'movie' | 'tv',
      page ? parseInt(page as string) : 1
    );
    res.json(results);
  } catch (err) {
    next(err);
  }
});

// Top Rated
router.get('/top_rated/:mediaType', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mediaType } = req.params;
    if (!['movie', 'tv'].includes(mediaType)) {
      res.status(400).json({ error: 'Invalid mediaType' });
      return;
    }
    const { page } = req.query;
    const results = await tmdbService.getTopRated(
      mediaType as 'movie' | 'tv',
      page ? parseInt(page as string) : 1
    );
    res.json(results);
  } catch (err) {
    next(err);
  }
});

// Upcoming
router.get('/upcoming', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page } = req.query;
    const results = await tmdbService.getUpcoming(page ? parseInt(page as string) : 1);
    res.json(results);
  } catch (err) {
    next(err);
  }
});

// Movie detail
router.get('/movie/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid movie id' });
      return;
    }
    const [detail, credits] = await Promise.all([
      tmdbService.getMovie(id),
      tmdbService.getMovieCredits(id),
    ]);
    res.json({ ...detail, credits });
  } catch (err) {
    next(err);
  }
});

// TV detail
router.get('/tv/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid tv id' });
      return;
    }
    const [detail, credits] = await Promise.all([
      tmdbService.getTv(id),
      tmdbService.getTvCredits(id),
    ]);
    res.json({ ...detail, credits });
  } catch (err) {
    next(err);
  }
});

// Genres
router.get('/genres/:mediaType', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { mediaType } = req.params;
    if (!['movie', 'tv'].includes(mediaType)) {
      res.status(400).json({ error: 'Invalid mediaType' });
      return;
    }
    const results = await tmdbService.getGenres(mediaType as 'movie' | 'tv');
    res.json(results);
  } catch (err) {
    next(err);
  }
});

export default router;
