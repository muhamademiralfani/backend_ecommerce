import { Schema, model, Document, Types } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  categoryId: Types.ObjectId;
  averageRating: number;
  totalReviews: number;
  isFeatured: boolean;
  isActive: boolean;
  tags: string[];
  sku: string;
}

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  stock: { type: Number, required: true },
  images: { type: [String], default: [] },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  tags: { type: [String], default: [] },
  sku: { type: String, required: true, unique: true }
}, { timestamps: true });

export const ProductModel = model<IProduct>('Product', ProductSchema);
