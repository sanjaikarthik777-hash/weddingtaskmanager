import { Request, Response } from 'express';
import { CloudinaryService } from '../services/cloudinaryService';

export async function uploadFile(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded.' });
      return;
    }

    // Mock upload using service
    const fileUrl = await CloudinaryService.uploadImage(req.file.buffer);
    res.json({
      message: 'File uploaded successfully.',
      url: fileUrl,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
