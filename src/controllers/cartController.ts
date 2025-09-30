import { Request, Response } from 'express';
import { CartModel } from '../models/Cart';
import { ProductModel } from '../models/Product';

interface AuthRequest extends Request {
  user?: any;
}

export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    const cart = await CartModel.findOne({ userId: req.user._id }).populate('items.productId');
    return res.json(cart || { items: [], totalAmount: 0 });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, quantity } = req.body;
    const product = await ProductModel.findById(productId);
    
    if (!product || product.stock < quantity) {
      return res.status(400).json({ message: 'Product not available' });
    }

    let cart = await CartModel.findOne({ userId: req.user._id });
    
    if (!cart) {
      cart = new CartModel({ userId: req.user._id, items: [], totalAmount: 0 });
    }

    const existingItem = cart.items.find(item => item.productId.toString() === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ productId, quantity, price: product.price });
    }

    // Hitung ulang total
    cart.totalAmount = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    await cart.save();
    return res.json(cart);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const cart = await CartModel.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.items.find(item => item.productId.toString() === productId);
    if (!item) return res.status(404).json({ message: 'Item not found in cart' });

    if (quantity <= 0) {
      cart.items = cart.items.filter(item => item.productId.toString() !== productId);
    } else {
      item.quantity = quantity;
    }

    cart.totalAmount = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    await cart.save();
    return res.json(cart);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const removeFromCart = async (req: AuthRequest, res: Response) => {
  try {
    const { productId } = req.params;
    
    const cart = await CartModel.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.items = cart.items.filter(item => item.productId.toString() !== productId);
    cart.totalAmount = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    await cart.save();
    return res.json(cart);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    await CartModel.findOneAndUpdate(
      { userId: req.user._id },
      { items: [], totalAmount: 0 },
      { new: true }
    );
    return res.json({ message: 'Cart cleared' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};
