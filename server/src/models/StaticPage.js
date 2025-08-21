import mongoose from 'mongoose';

const staticPageSchema = new mongoose.Schema({
  title: { type: String, required: true },
  contentDelta: { type: Object, required: true },
  contentHtml: { type: String, required: true },
  lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  category: { type: String, required: true },
  status: {
    type: String,
    enum: ['active', 'draft'],
    default: 'draft',
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model('StaticPage', staticPageSchema);
