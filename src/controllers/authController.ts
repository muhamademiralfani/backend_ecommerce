import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import { hashPassword, comparePassword } from '../utils/hash';
import { signJwt } from '../utils/jwt';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) return res.status(409).json({ message: 'User already exists' });

    const passwordHash = await hashPassword(password);
    const user = new UserModel({ email, passwordHash, role: role || 'user' });
    await user.save();

    return res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await UserModel.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await comparePassword(password, user.passwordHash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = signJwt({ id: user._id, role: user.role });
    return res.json({ token });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};
