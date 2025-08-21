import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    setId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySet', required: true },
    studyMode: {
      type: String,
      default: 'flashcard',
    },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date },
    cardsStudied: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Term' }],
    termsOrder: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Term' }],
    currentPosition: { type: Number, default: 0 },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model('StudySession', studySessionSchema);
