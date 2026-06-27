import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
  id: string;
  taskId: string;
  author: string;
  text: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    taskId: { type: String, required: true },
    author: { type: String, required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

CommentSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

export const CommentModel =
  mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema);
