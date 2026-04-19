import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);

// POST / — Upsert a swiped item (LIKED or PASSED)
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { tmdbId, mediaType, action } = req.body as {
      tmdbId: number;
      mediaType: string;
      action: string;
    };

    if (!tmdbId || !mediaType || !action) {
      res.status(400).json({ error: 'tmdbId, mediaType, and action are required' });
      return;
    }

    if (action !== 'LIKED' && action !== 'PASSED') {
      res.status(400).json({ error: 'action must be "LIKED" or "PASSED"' });
      return;
    }

    const swipe = await prisma.swipedItem.upsert({
      where: {
        tmdbId_mediaType_userId: {
          tmdbId: Number(tmdbId),
          mediaType,
          userId: req.userId!,
        },
      },
      update: { action },
      create: {
        tmdbId: Number(tmdbId),
        mediaType,
        action,
        userId: req.userId!,
      },
    });

    res.json({ success: true, swipe });
  } catch (err) {
    next(err);
  }
});

// GET /passed — Return all PASSED items for the current user
router.get('/passed', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const items = await prisma.swipedItem.findMany({
      where: { userId: req.userId!, action: 'PASSED' },
      select: { tmdbId: true, mediaType: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ passed: items });
  } catch (err) {
    next(err);
  }
});

// DELETE /:tmdbId/:mediaType — Remove a swiped item (undo a pass)
router.delete('/:tmdbId/:mediaType', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const tmdbId = Number(req.params.tmdbId);
    const { mediaType } = req.params;

    if (isNaN(tmdbId)) {
      res.status(400).json({ error: 'tmdbId must be a number' });
      return;
    }

    const existing = await prisma.swipedItem.findUnique({
      where: {
        tmdbId_mediaType_userId: {
          tmdbId,
          mediaType,
          userId: req.userId!,
        },
      },
    });

    if (!existing) {
      res.status(404).json({ error: 'Swiped item not found' });
      return;
    }

    await prisma.swipedItem.delete({
      where: {
        tmdbId_mediaType_userId: {
          tmdbId,
          mediaType,
          userId: req.userId!,
        },
      },
    });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
