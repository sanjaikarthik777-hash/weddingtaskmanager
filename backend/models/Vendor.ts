import mongoose, { Schema, Document } from 'mongoose';

export interface IVendor extends Document {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  website?: string;
  category?: string;
  paymentStatus?: string;
  bookingDate?: string;
  budgetAmount?: number;
  paidAmount?: number;
  contract?: string;
  reviews?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const VendorSchema = new Schema<IVendor>(
  {
    name: { type: String, required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    website: { type: String, default: '' },
    category: { type: String, default: 'Other' },
    paymentStatus: { type: String, default: 'Pending' },
    bookingDate: { type: String, default: '' },
    budgetAmount: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    contract: { type: String, default: '' },
    reviews: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

VendorSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

export const VendorModel = mongoose.models.Vendor || mongoose.model<IVendor>('Vendor', VendorSchema);
