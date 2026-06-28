import mongoose, { Schema, Document } from 'mongoose';

export interface IGuest extends Document {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  familyGroup?: string;
  mealPreference?: string;
  invitationStatus?: string;
  rsvpStatus?: string;
  tableAssignment?: string;
  qrCode?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const GuestSchema = new Schema<IGuest>(
  {
    name: { type: String, required: true },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    familyGroup: { type: String, default: 'Friends' },
    mealPreference: { type: String, default: 'Vegetarian' },
    invitationStatus: { type: String, default: 'Draft' },
    rsvpStatus: { type: String, default: 'Pending' },
    tableAssignment: { type: String, default: 'Unassigned' },
    qrCode: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

GuestSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

export const GuestModel = mongoose.models.Guest || mongoose.model<IGuest>('Guest', GuestSchema);
