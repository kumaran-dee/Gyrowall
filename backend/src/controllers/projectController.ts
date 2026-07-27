import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

const prisma = new PrismaClient();

const projectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  settings: z.record(z.string(), z.any()).optional(),
  thumbnailUrl: z.string().optional(),
  originalImageUrl: z.string().optional(),
  depthMapUrl: z.string().optional(),
  layers: z.record(z.string(), z.any()).optional(),
});

export async function getProjects(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.userId as string },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
}

export async function getProject(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.id as string, userId: req.userId as string },
    });
    if (!project) throw createError('Project not found', 404);
    res.json({ project });
  } catch (err) {
    next(err);
  }
}

export async function createProject(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = projectSchema.parse(req.body);
    const project = await prisma.project.create({
      data: {
        name: body.name,
        description: body.description || null,
        settings: (body.settings || {}) as any,
        originalImageUrl: body.originalImageUrl || null,
        depthMapUrl: body.depthMapUrl || null,
        layers: (body.layers || {}) as any,
        thumbnailUrl: body.thumbnailUrl || null,
        userId: req.userId as string,
      },
    });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = projectSchema.partial().parse(req.body);
    const projectId = req.params.id as string;
    
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId: req.userId as string },
    });
    if (!project) throw createError('Project not found', 404);

    const updateData: any = {};
    if (body.name !== undefined) updateData.name = body.name;
    if (body.description !== undefined) updateData.description = body.description || null;
    if (body.settings !== undefined) updateData.settings = body.settings;
    if (body.originalImageUrl !== undefined) updateData.originalImageUrl = body.originalImageUrl || null;
    if (body.depthMapUrl !== undefined) updateData.depthMapUrl = body.depthMapUrl || null;
    if (body.layers !== undefined) updateData.layers = body.layers;
    if (body.thumbnailUrl !== undefined) updateData.thumbnailUrl = body.thumbnailUrl || null;

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: updateData,
    });
    res.json({ project: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const projectId = req.params.id as string;
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId: req.userId as string },
    });
    if (!project) throw createError('Project not found', 404);

    await prisma.project.delete({ where: { id: projectId } });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
}
