import { Router } from 'express';
import {
  getPublicPages,
  getPageBySlug,
  createPage,
  updatePage,
  deletePage
} from '../controllers/cmsController';
import { protect, adminOnly } from '../middlewares/authMiddleware';

const router = Router();

// Public CMS routes
router.get('/', getPublicPages);          // GET /api/pages
router.get('/:slug', getPageBySlug);      // GET /api/pages/:slug

// Admin-only CMS routes
router.post('/', protect, adminOnly, createPage);         // POST /api/pages
router.put('/:id', protect, adminOnly, updatePage);       // PUT /api/pages/:id
router.delete('/:id', protect, adminOnly, deletePage);    // DELETE /api/pages/:id

export default router;
