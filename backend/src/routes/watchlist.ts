import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);

// GET all watchlist items
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const items = await prisma.watchlistItem.findMany({
      where: { userId: req.userId },
      orderBy: { position: 'asc' },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET single watchlist item
router.get('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const item = await prisma.watchlistItem.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!item) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST add item to watchlist
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      tmdbId,
      mediaType,
      title,
      originalTitle,
      posterPath,
      backdropPath,
      overview,
      releaseDate,
      voteAverage,
      voteCount,
      genreIds,
      genreNames,
      runtime,
      popularity,
      folderId,
      priority,
    } = req.body;

    if (!tmdbId || !mediaType || !title) {
      res.status(400).json({ error: 'tmdbId, mediaType, and title are required' });
      return;
    }

    const maxPos = await prisma.watchlistItem.aggregate({
      where: { userId: req.userId },
      _max: { position: true },
    });
    const position = (maxPos._max.position ?? 0) + 1;

    const item = await prisma.watchlistItem.create({
      data: {
        tmdbId: parseInt(tmdbId),
        mediaType,
        title,
        originalTitle,
        posterPath,
        backdropPath,
        overview,
        releaseDate,
        voteAverage: voteAverage ? parseFloat(voteAverage) : undefined,
        voteCount: voteCount ? parseInt(voteCount) : undefined,
        genreIds: genreIds || [],
        genreNames: genreNames || [],
        runtime: runtime ? parseInt(runtime) : undefined,
        popularity: popularity ? parseFloat(popularity) : undefined,
        folderId: folderId || null,
        priority: priority || null,
        position,
        userId: req.userId,
      },
    });

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

// PATCH update watchlist item
router.patch('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.watchlistItem.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }

    const { watched, userRating, userNotes, priority, folderId, position } = req.body;
    const updateData: Record<string, unknown> = {};

    if (watched !== undefined) {
      updateData.watched = watched;
      updateData.watchedAt = watched ? new Date() : null;
    }
    if (userRating !== undefined) updateData.userRating = userRating;
    if (userNotes !== undefined) updateData.userNotes = userNotes;
    if (priority !== undefined) updateData.priority = priority;
    if (folderId !== undefined) updateData.folderId = folderId;
    if (position !== undefined) updateData.position = position;

    const item = await prisma.watchlistItem.update({
      where: { id: req.params.id },
      data: updateData,
    });

    res.json(item);
  } catch (err) {
    next(err);
  }
});

// DELETE remove from watchlist
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.watchlistItem.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) {
      res.status(404).json({ error: 'Item not found' });
      return;
    }

    await prisma.watchlistItem.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// POST bulk reorder
router.post('/reorder', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { items } = req.body as { items: Array<{ id: string; position: number }> };

    if (!Array.isArray(items)) {
      res.status(400).json({ error: 'items must be an array' });
      return;
    }

    await prisma.$transaction(
      items.map(({ id, position }) =>
        prisma.watchlistItem.updateMany({
          where: { id, userId: req.userId },
          data: { position },
        })
      )
    );

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
