import { Request, Response } from 'express';
import { WishlistModel } from '../models/Wishlist'
interface AuthRequest extends Request {
  user?: any;
}

export const getWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const wishlist = await WishlistModel.findOne({ userId: req.user._id }).populate('products');
    return res.json(wishlist || { products: [] });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const addToWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const { productId } = req.body;
    
    let wishlist = await WishlistModel.findOne({ userId: req.user._id });
    
    if (!wishlist) {
      wishlist = new WishlistModel({ userId: req.user._id, products: [] });
    }

    if (!wishlist.products.includes(productId)) {
      wishlist.products.push(productId);
      await wishlist.save();
    }

    return res.json({ message: 'Added to wishlist' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const removeFromWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const { productId } = req.params;
    
    const wishlist = await WishlistModel.findOne({ userId: req.user._id });
    if (!wishlist) return res.status(404).json({ message: 'Wishlist not found' });

    wishlist.products = wishlist.products.filter(id => id.toString() !== productId);
    await wishlist.save();

    return res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};
