import mongoose, { Schema, Document } from 'mongoose';

export interface IBudget extends Document {
  id: string;
  category: string;
  estimated?: number;
  actual?: number;
  paid?: number;
  status?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BudgetSchema = new Schema<IBudget>(
  {
    category: { type: String, required: true },
    estimated: { type: Number, default: 0 },
    actual: { type: Number, default: 0 },
    paid: { type: Number, default: 0 },
    status: { type: String, default: 'Pending' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

BudgetSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

export const BudgetModel = mongoose.models.Budget || mongoose.model<IBudget>('Budget', BudgetSchema);
