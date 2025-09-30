// src/routes/uploadRoutes.ts
import { Router } from 'express';
import { protect, adminOnly } from '../middlewares/authMiddleware';
import { upload } from '../utils/multer';

const router = Router();

router.post('/image', protect, adminOnly, upload.single('image'), (req, res) => {
  // Multer + CloudinaryStorage menaruh info file di req.file
  // @ts-ignore
  const file = req.file as Express.Multer.File & { path?: string; filename?: string };
  // Multer-Cloudinary menyertakan path (secure URL) di file.path
  return res.status(201).json({
    url: (file as any).path,
    public_id: (file as any).filename,
  });
});

export default router;
