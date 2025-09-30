import { Router } from 'express';
import { protect, adminOnly } from '../middlewares/authMiddleware';
import { createOrder, getUserOrders, getAllOrders, updateOrderStatus } from '../controllers/orderController';

const router = Router();

router.post('/', protect, createOrder);
router.get('/', protect, getUserOrders);

// Admin routes
router.get('/admin', protect, adminOnly, getAllOrders);
router.put('/admin/:id', protect, adminOnly, updateOrderStatus);

export default router;
