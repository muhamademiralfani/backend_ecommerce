import { Request, Response } from "express";
import { ProductModel } from "../models/Product";
import { Types } from "mongoose";

type MulterFile = Express.Multer.File & { path?: string; filename?: string };

export const listProducts = async (req: Request, res: Response) => {
  try {
    const products = await ProductModel.find();
    return res.json(products);
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, description, price, stock, sku, categoryId, tags = [], isFeatured = false } = req.body;
    const files = (req.files as MulterFile[]) || [];
    const urls = files.map(f => (f as any).path).filter(Boolean);

    // Required fields
    if (!name || !sku || !price || !stock || !categoryId) {
      return res.status(400).json({ message: "name, sku, price, stock, and categoryId are required" });
    }

    // Unique SKU
    const existing = await ProductModel.findOne({ sku });
    if (existing) {
      return res.status(409).json({ message: "SKU already exists" });
    }

    // Validate categoryId
    if (!Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: "Invalid categoryId" });
    }

    // Must upload at least one image
    if (!urls.length) {
      return res.status(400).json({ message: "No images uploaded" });
    }

    const product = await ProductModel.create({
      name,
      description,
      price: Number(price),
      stock: Number(stock),
      sku,
      categoryId: new Types.ObjectId(categoryId),
      images: urls,
      tags,
      isFeatured,
    });

    return res.status(201).json(product);
  } catch (error: any) {
    console.error("Create product error:", error);
    if (error.code === 11000) {
      return res.status(409).json({ message: "Duplicate key error" });
    }
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const files = (req.files as MulterFile[]) || [];
    const urls = files.map(f => (f as any).path).filter(Boolean);
    const { sku, categoryId } = req.body;

    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await ProductModel.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // If SKU changed, check uniqueness
    if (sku && sku !== product.sku) {
      const dup = await ProductModel.findOne({ sku });
      if (dup) {
        return res.status(409).json({ message: "SKU already exists" });
      }
      product.sku = sku;
    }

    // Update other fields
    if (req.body.name) product.name = req.body.name;
    if (req.body.description) product.description = req.body.description;
    if (req.body.price) product.price = Number(req.body.price);
    if (req.body.stock) product.stock = Number(req.body.stock);
    if (categoryId) {
      if (!Types.ObjectId.isValid(categoryId)) {
        return res.status(400).json({ message: "Invalid categoryId" });
      }
      product.categoryId = new Types.ObjectId(categoryId);
    }
    if (urls.length) {
      product.images = urls;
    }
    if (req.body.tags) product.tags = req.body.tags;
    if (req.body.isFeatured !== undefined) product.isFeatured = req.body.isFeatured;
    if (req.body.isActive !== undefined) product.isActive = req.body.isActive;

    await product.save();
    return res.json(product);
  } catch (error: any) {
    console.error("Update product error:", error);
    if (error.code === 11000) {
      return res.status(409).json({ message: "Duplicate key error" });
    }
    return res.status(500).json({ message: "Server error" });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const product = await ProductModel.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    return res.json({ message: "Product deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};
