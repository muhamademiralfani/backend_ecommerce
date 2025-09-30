import { Schema, model, Document } from 'mongoose';

export interface ICmsPage extends Document {
  slug: string;
  title: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  isPublished: boolean;
  featuredImage?: string;
}

const CmsPageSchema = new Schema<ICmsPage>({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  metaTitle: String,
  metaDescription: String,
  isPublished: { type: Boolean, default: false },
  featuredImage: String
}, { timestamps: true });

export const CmsPageModel = model<ICmsPage>('CmsPage', CmsPageSchema);
