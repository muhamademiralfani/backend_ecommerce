import multer from 'multer'
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from './cloudinary';

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: 'ecommerce-products',
    resource_type: 'image',
    public_id: `${Date.now()}-${file.originalname.replace(/\W+/g, '-')}`,
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  }),
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req : any, file : any, cb : Function) => {
    const ok = /image\/(jpeg|png|webp|gif)/.test(file.mimetype);
    cb(ok ? null : new Error('Invalid image type'), ok);
  },
});
