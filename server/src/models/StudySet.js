// models/studySet.js
import mongoose from 'mongoose';

const studySetSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  title: String,
  description: String,
  accessType: { type: String, enum: ['public', 'private'], default: 'public' },
  passwordHash: String,
  visibility: { type: String, enum: ['visible', 'hidden'], default: 'visible' },
  tags: [String],
  starredBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Account' }],

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

studySetSchema.index({ ownerId: 1 });
studySetSchema.index({ accessType: 1, visibility: 1 });

export default mongoose.model('StudySet', studySetSchema);
