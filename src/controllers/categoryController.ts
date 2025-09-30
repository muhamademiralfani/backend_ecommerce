import { Request, Response } from 'express';
import { CategoryModel, ICategory } from '../models/Category';
import { Types, Schema } from 'mongoose';


// Get all categories (public access)
export const listCategories = async (req: Request, res: Response) => {
  try {
    const { includeInactive } = req.query;
    
    // Filter berdasarkan status active, kecuali admin yang minta include inactive
    const filter = includeInactive === 'true' ? {} : { isActive: true };
    
    const categories = await CategoryModel.find(filter)
      .populate('parentCategory', 'name slug')
      .sort({ name: 1 });
    
    // Group categories: main categories and subcategories
    const mainCategories = categories.filter(cat => !cat.parentCategory);
    const subcategories = categories.filter(cat => cat.parentCategory);
    
    // Attach subcategories to their parent
    const categoriesWithSubs = mainCategories.map(parent => {
      const parentObj = parent.toObject();
      return {
        ...parentObj,
        subcategories: subcategories.filter(sub => {
          if (!sub.parentCategory) return false;
          const parentId = (sub.parentCategory as any)._id || sub.parentCategory;
        return String(parentId) === String(parent._id);
        }).map(sub => sub.toObject())
      };
    });
    
    return res.json({
      categories: categoriesWithSubs,
      totalCount: categories.length
    });
  } catch (error) {
    console.error('List categories error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Get single category by ID or slug
export const getCategory = async (req: Request, res: Response) => {
  try {
    const { identifier } = req.params; // bisa ID atau slug
    
    // Coba cari berdasarkan ID dulu, kalau gagal cari berdasarkan slug
    let category: ICategory | null = null;
    
    // Check if identifier is a valid ObjectId
    if (Types.ObjectId.isValid(identifier)) {
      category = await CategoryModel.findById(identifier)
        .populate('parentCategory', 'name slug');
    }
    
    // If not found by ID, try by slug
    if (!category) {
      category = await CategoryModel.findOne({ slug: identifier })
        .populate('parentCategory', 'name slug');
    }
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Jika ini parent category, ambil juga subcategories
    const subcategories = await CategoryModel.find({ 
      parentCategory: category._id,
      isActive: true 
    });
    
    const categoryObj = category.toObject();
    
    return res.json({
      ...categoryObj,
      subcategories: subcategories.map(sub => sub.toObject())
    });
  } catch (error) {
    console.error('Get category error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Create new category (admin only)
export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, slug, description, image, parentCategory } = req.body;
    
    if (!name || !slug) {
      return res.status(400).json({ message: 'Name and slug are required' });
    }
    
    // Check if slug already exists
    const existingCategory = await CategoryModel.findOne({ slug });
    if (existingCategory) {
      return res.status(409).json({ message: 'Slug already exists' });
    }
    
    // Validate parent category if provided
    if (parentCategory) {
      if (!Types.ObjectId.isValid(parentCategory)) {
        return res.status(400).json({ message: 'Invalid parent category ID' });
      }
      
      const parentExists = await CategoryModel.findById(parentCategory);
      if (!parentExists) {
        return res.status(400).json({ message: 'Parent category not found' });
      }
      
      // Prevent creating subcategory of subcategory (max 2 levels)
      if (parentExists.parentCategory) {
        return res.status(400).json({ 
          message: 'Cannot create subcategory of subcategory. Max 2 levels allowed.' 
        });
      }
    }
    
    const category = new CategoryModel({
      name,
      slug,
      description,
      image,
      parentCategory: parentCategory ? new Types.ObjectId(parentCategory) : undefined,
      isActive: true
    });
    
    await category.save();
    
    // Populate parent info before returning
    await category.populate('parentCategory', 'name slug');
    
    return res.status(201).json(category.toObject());
  } catch (error) {
    console.error('Create category error:', error);
    if ((error as any).code === 11000) {
      return res.status(409).json({ message: 'Category name or slug already exists' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
};

// Update category (admin only)
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, slug, description, image, parentCategory, isActive } = req.body;
    
    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    
    const category = await CategoryModel.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // If updating slug, check for conflicts
    if (slug && slug !== category.slug) {
      const existingCategory = await CategoryModel.findOne({ slug });
      if (existingCategory) {
        // existingCategory._id may be typed as unknown; normalize to string safely
        const existingId = (existingCategory as any)._id;
        if (String(existingId) !== id) {
          return res.status(409).json({ message: 'Slug already exists' });
        }
      }
    }
    
    // Validate parent category if being changed
    if (parentCategory !== undefined) {
      if (parentCategory) {
        // Can't set self as parent
        if (parentCategory === id) {
          return res.status(400).json({ message: 'Category cannot be its own parent' });
        }
        
        if (!Types.ObjectId.isValid(parentCategory)) {
          return res.status(400).json({ message: 'Invalid parent category ID' });
        }
        
        const parentExists = await CategoryModel.findById(parentCategory);
        if (!parentExists) {
          return res.status(400).json({ message: 'Parent category not found' });
        }
        
        // Prevent making parent of existing subcategories
        if (parentExists.parentCategory) {
          return res.status(400).json({ 
            message: 'Cannot set subcategory as parent' 
          });
        }
        
        // Check if this category has subcategories - can't become subcategory if it has children
        const hasSubcategories = await CategoryModel.exists({ parentCategory: id });
        if (hasSubcategories) {
          return res.status(400).json({ 
            message: 'Category with subcategories cannot become a subcategory' 
          });
        }
      }
    }
    
    // Update fields
    if (name !== undefined) category.name = name;
    if (slug !== undefined) category.slug = slug;
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (parentCategory !== undefined) {
      category.parentCategory = parentCategory
        ? (new Types.ObjectId(parentCategory) as unknown as Schema.Types.ObjectId)
        : undefined;
    }
    if (isActive !== undefined) category.isActive = isActive;
    
    await category.save();
    await category.populate('parentCategory', 'name slug');
    
    return res.json(category.toObject());
  } catch (error) {
    console.error('Update category error:', error);
    if ((error as any).code === 11000) {
      return res.status(409).json({ message: 'Category name or slug already exists' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
};

// Delete category (admin only)
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    
    const category = await CategoryModel.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Check if category has subcategories
    const subcategoriesCount = await CategoryModel.countDocuments({ parentCategory: id });
    if (subcategoriesCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete category. It has ${subcategoriesCount} subcategories. Delete subcategories first.` 
      });
    }
    
    // Check if category has products (uncomment when Product model is integrated)
    /*
    const { ProductModel } = await import('../models/Product');
    const productsCount = await ProductModel.countDocuments({ categoryId: id });
    if (productsCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete category. It has ${productsCount} products. Move or delete products first.` 
      });
    }
    */
    
    await CategoryModel.findByIdAndDelete(id);
    
    return res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Soft delete - set isActive to false instead of actual deletion
export const deactivateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    
    const category = await CategoryModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).populate('parentCategory', 'name slug');
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Also deactivate subcategories
    await CategoryModel.updateMany(
      { parentCategory: id },
      { isActive: false }
    );
    
    return res.json({ 
      message: 'Category deactivated successfully',
      category: category.toObject()
    });
  } catch (error) {
    console.error('Deactivate category error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Reactivate category
export const activateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid category ID' });
    }
    
    const category = await CategoryModel.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true }
    ).populate('parentCategory', 'name slug');
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    return res.json({ 
      message: 'Category activated successfully',
      category: category.toObject()
    });
  } catch (error) {
    console.error('Activate category error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Get category statistics (admin only)
export const getCategoryStats = async (req: Request, res: Response) => {
  try {
    const totalCategories = await CategoryModel.countDocuments();
    const activeCategories = await CategoryModel.countDocuments({ isActive: true });
    const mainCategories = await CategoryModel.countDocuments({ 
      parentCategory: { $exists: false } 
    });
    const subcategories = await CategoryModel.countDocuments({ 
      parentCategory: { $exists: true } 
    });
    
    const stats = {
      totalCategories,
      activeCategories,
      inactiveCategories: totalCategories - activeCategories,
      mainCategories,
      subcategories
    };
    
    return res.json(stats);
  } catch (error) {
    console.error('Get category stats error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};