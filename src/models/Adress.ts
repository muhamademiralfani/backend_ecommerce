import { Schema, model, Document, Types } from 'mongoose';

export interface IAddress extends Document {
  userId: Types.ObjectId;
  type: 'home' | 'work' | 'other';
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

const AddressSchema = new Schema<IAddress>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['home', 'work', 'other'], default: 'home' },
  recipientName: { type: String, required: true },
  phone: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, required: true },
  isDefault: { type: Boolean, default: false }
}, { timestamps: true });

export const AddressModel = model<IAddress>('Address', AddressSchema);
