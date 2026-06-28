import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  id: string;
  name: string;
  email: string;
  password: string;
  role: string;
  isVerified: boolean;
  verificationCode?: string | null;
  resetCode?: string | null;
  profilePic?: string;
  weddingDate?: string;
  budgetLimit?: number;
  theme?: string;
  currency?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'couple' },
    isVerified: { type: Boolean, default: false },
    verificationCode: { type: String, default: null },
    resetCode: { type: String, default: null },
    profilePic: { type: String, default: '' },
    weddingDate: { type: String, default: '' },
    budgetLimit: { type: Number, default: 2000000 },
    theme: { type: String, default: 'rose_gold' },
    currency: { type: String, default: 'INR' },
  },
  { timestamps: true }
);

// Virtual 'id' to match JSONCollection interface
UserSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

export const UserModel = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
