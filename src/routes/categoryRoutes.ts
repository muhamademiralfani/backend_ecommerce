import { Router } from 'express';
import {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  deactivateCategory,
  activateCategory,
  getCategoryStats
} from '../controllers/categoryController';
import { protect, adminOnly } from '../middlewares/authMiddleware';

const router = Router();

// Public routes
router.get('/', listCategories);                    // GET /api/categories
router.get('/:identifier', getCategory);            // GET /api/categories/:id or /api/categories/:slug

// Admin only routes
router.post('/', protect, adminOnly, createCategory);        // POST /api/categories
router.put('/:id', protect, adminOnly, updateCategory);      // PUT /api/categories/:id
router.delete('/:id', protect, adminOnly, deleteCategory);   // DELETE /api/categories/:id

// Admin soft delete routes
router.patch('/:id/deactivate', protect, adminOnly, deactivateCategory);  // PATCH /api/categories/:id/deactivate
router.patch('/:id/activate', protect, adminOnly, activateCategory);      // PATCH /api/categories/:id/activate

// Admin analytics
router.get('/admin/stats', protect, adminOnly, getCategoryStats);         // GET /api/categories/admin/stats

export default router;