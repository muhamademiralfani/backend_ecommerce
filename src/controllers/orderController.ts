import { Request, Response } from 'express';
import { OrderModel } from '../models/Order';
import { ProductModel } from '../models/Product';

interface AuthRequest extends Request {
  user?: any;
}

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { products } = req.body; // [{productId, quantity}]
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: 'Products required' });
    }

    // Hitung total amount
    let totalAmount = 0;
    for (const item of products) {
      const product = await ProductModel.findById(item.productId);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({ message: 'Product not available in stock' });
      }
      totalAmount += product.price * item.quantity;
    }

    // Buat order
    const order = new OrderModel({
      userId: req.user._id,
      products,
      totalAmount,
      status: 'pending'
    });
    await order.save();

    // Kurangi stok produk
    for (const item of products) {
      await ProductModel.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
    }

    return res.status(201).json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getUserOrders = async (req: AuthRequest, res: Response) => {
  try {
    const orders = await OrderModel.find({ userId: req.user._id }).populate('products.productId');
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const orders = await OrderModel.find().populate('products.productId').populate('userId', 'email');
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const order = await OrderModel.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json(order);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};
