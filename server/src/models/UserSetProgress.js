import mongoose from 'mongoose';

const userSetProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    setId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySet', required: true },
    studiedCount: { type: Number, default: 0 },
    currentIndex: { type: Number, default: 0 },
    lastStudiedAt: Date,
  },
  {
    timestamps: true,
  },
);

export default mongoose.model('UserSetProgress', userSetProgressSchema);
