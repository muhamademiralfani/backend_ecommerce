import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload, Secret } from 'jsonwebtoken';
import { UserModel } from '../models/User';

interface AuthRequest extends Request {
  user?: any;
}

interface TokenPayload extends JwtPayload {
  id: string; // atau _id jika di-sign seperti itu
  role: 'user' | 'admin';
}

export const protect = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized - Token missing' });
  }

  const token = authHeader.slice(7); // setelah 'Bearer '
  try {
    const secret = process.env.JWT_SECRET as Secret;
    const decoded = jwt.verify(token, secret) as TokenPayload; // penegasan tipe

    if (!decoded || typeof decoded !== 'object' || !decoded.id) {
      return res.status(401).json({ message: 'Unauthorized - Invalid token payload' });
    }

    const user = await UserModel.findById(decoded.id).select('-passwordHash');
    if (!user) return res.status(401).json({ message: 'Unauthorized - User not found' });

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized - Invalid token' });
  }
};


export const adminOnly = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden - Admins only' });
  }
  next();
};