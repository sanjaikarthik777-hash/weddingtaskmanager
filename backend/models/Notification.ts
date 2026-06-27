import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  id: string;
  text: string;
  type?: string;
  read?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    text: { type: String, required: true },
    type: { type: String, default: 'general' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

export const NotificationModel =
  mongoose.models.Notification ||
  mongoose.model<INotification>('Notification', NotificationSchema);
