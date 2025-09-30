import { Router } from 'express';
import {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController';
import { protect, adminOnly } from '../middlewares/authMiddleware';
import { upload } from '../utils/multer';

const router = Router();

router.get('/', listProducts);
router.post('/', protect, adminOnly,  upload.array('images', 5), createProduct);
router.put('/:id', protect, adminOnly, upload.array('images', 5), updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
