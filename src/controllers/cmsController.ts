import { Request, Response } from 'express';
import { CmsPageModel } from '../models/CmsPage';

export const getPublicPages = async (req: Request, res: Response) => {
  try {
    const pages = await CmsPageModel.find({ isPublished: true }).select('-content');
    return res.json(pages);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getPageBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const page = await CmsPageModel.findOne({ slug, isPublished: true });
    
    if (!page) return res.status(404).json({ message: 'Page not found' });
    
    return res.json(page);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createPage = async (req: Request, res: Response) => {
  try {
    const page = await CmsPageModel.create(req.body);
    return res.status(201).json(page);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updatePage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const page = await CmsPageModel.findByIdAndUpdate(id, req.body, { new: true });
    
    if (!page) return res.status(404).json({ message: 'Page not found' });
    
    return res.json(page);
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deletePage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const page = await CmsPageModel.findByIdAndDelete(id);
    
    if (!page) return res.status(404).json({ message: 'Page not found' });
    
    return res.json({ message: 'Page deleted' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
};
