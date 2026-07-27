import { Request, Response, NextFunction } from 'express';
import path from 'path';
import sharp from 'sharp';
import { config } from '../config/env';
import { createError } from '../middleware/errorHandler';

export async function uploadImage(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw createError('No file uploaded', 400);

    const file = req.file;
    const filePath = file.path;
    const filename = file.filename;

    // Get image metadata and optimize
    const imageInfo = await sharp(filePath).metadata();
    
    // Generate thumbnail
    const thumbName = `thumb_${filename}`;
    const thumbPath = path.join(process.cwd(), config.UPLOAD_DIR, thumbName);
    
    await sharp(filePath)
      .resize(400, 300, { fit: 'cover' })
      .webp({ quality: 80 })
      .toFile(thumbPath);

    // Resize original if too large (max 2048px)
    if ((imageInfo.width || 0) > 2048 || (imageInfo.height || 0) > 2048) {
      await sharp(filePath)
        .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
        .toFile(filePath + '_optimized');
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    
    res.json({
      success: true,
      url: `${baseUrl}/uploads/${filename}`,
      thumbnailUrl: `${baseUrl}/uploads/${thumbName}`,
      metadata: {
        width: imageInfo.width,
        height: imageInfo.height,
        format: imageInfo.format,
        size: file.size,
      },
    });
  } catch (err) {
    next(err);
  }
}
