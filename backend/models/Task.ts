import mongoose, { Schema, Document } from 'mongoose';

export interface ITask extends Document {
  id: string;
  name: string;
  description?: string;
  category?: string;
  priority?: string;
  status?: string;
  dueDate?: string;
  weddingPhase?: string;
  assignedMember?: string;
  budget?: number;
  checklist?: { id: string; text: string; completed: boolean }[];
  progress?: number;
  tags?: string[];
  colorLabel?: string;
  comments?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'General' },
    priority: { type: String, default: 'Medium' },
    status: { type: String, default: 'Pending' },
    dueDate: { type: String, default: '' },
    weddingPhase: { type: String, default: '' },
    assignedMember: { type: String, default: '' },
    budget: { type: Number, default: 0 },
    checklist: [
      {
        id: { type: String },
        text: { type: String },
        completed: { type: Boolean, default: false },
      },
    ],
    progress: { type: Number, default: 0 },
    tags: [{ type: String }],
    colorLabel: { type: String, default: '#B76E79' },
    comments: [{ type: String }],
  },
  { timestamps: true }
);

TaskSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

export const TaskModel = mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);
