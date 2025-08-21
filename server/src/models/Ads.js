import mongoose from 'mongoose';

const adSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['image', 'banner', 'popup'], default: 'image' },
  imageUrl: { type: String, required: true },
  link: { type: String },
  publicId: { type: String },
  page: { type: String, required: true },
  position: { type: Number },
  isActive: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model('Ad', adSchema);
