import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(requireAuth);

// GET all folders with nested children
router.get('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const folders = await prisma.folder.findMany({
      where: { userId: req.userId },
      orderBy: { position: 'asc' },
      include: {
        children: {
          orderBy: { position: 'asc' },
          include: {
            children: {
              orderBy: { position: 'asc' },
            },
            _count: { select: { items: true } },
          },
        },
        _count: { select: { items: true } },
      },
    });
    const rootFolders = folders.filter(f => !f.parentId);
    res.json(rootFolders);
  } catch (err) {
    next(err);
  }
});

// POST create folder
router.post('/', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, parentId, color, icon } = req.body;

    if (!name || typeof name !== 'string') {
      res.status(400).json({ error: 'name is required' });
      return;
    }

    const maxPos = await prisma.folder.aggregate({
      where: { userId: req.userId },
      _max: { position: true },
    });
    const position = (maxPos._max.position ?? 0) + 1;

    const folder = await prisma.folder.create({
      data: {
        name: name.trim(),
        parentId: parentId || null,
        color: color || '#7c5cfc',
        icon: icon || '📁',
        position,
        userId: req.userId,
      },
      include: {
        _count: { select: { items: true } },
        children: true,
      },
    });

    res.status(201).json(folder);
  } catch (err) {
    next(err);
  }
});

// PATCH update folder
router.patch('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.folder.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) {
      res.status(404).json({ error: 'Folder not found' });
      return;
    }

    const { name, color, icon, position, parentId } = req.body;
    const updateData: Record<string, unknown> = {};

    if (name !== undefined) updateData.name = name.trim();
    if (color !== undefined) updateData.color = color;
    if (icon !== undefined) updateData.icon = icon;
    if (position !== undefined) updateData.position = position;
    if (parentId !== undefined) updateData.parentId = parentId;

    const folder = await prisma.folder.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        _count: { select: { items: true } },
        children: { orderBy: { position: 'asc' } },
      },
    });

    res.json(folder);
  } catch (err) {
    next(err);
  }
});

// DELETE folder
router.delete('/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const existing = await prisma.folder.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) {
      res.status(404).json({ error: 'Folder not found' });
      return;
    }

    await prisma.folder.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// POST bulk reorder folders
router.post('/reorder', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { folders } = req.body as { folders: Array<{ id: string; position: number }> };

    if (!Array.isArray(folders)) {
      res.status(400).json({ error: 'folders must be an array' });
      return;
    }

    await prisma.$transaction(
      folders.map(({ id, position }) =>
        prisma.folder.updateMany({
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
