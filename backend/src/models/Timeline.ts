import mongoose, { Schema, Document } from 'mongoose';

export interface ITimeline extends Document {
  id: string;
  phaseName: string;
  status?: string;
  progress?: number;
  date?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TimelineSchema = new Schema<ITimeline>(
  {
    phaseName: { type: String, required: true },
    status: { type: String, default: 'Pending' },
    progress: { type: Number, default: 0 },
    date: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

TimelineSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

export const TimelineModel =
  mongoose.models.Timeline || mongoose.model<ITimeline>('Timeline', TimelineSchema);
