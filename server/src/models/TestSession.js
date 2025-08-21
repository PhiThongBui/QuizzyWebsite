import mongoose from 'mongoose';

const configSchema = new mongoose.Schema({
  questionTypes: { type: [String], enum: ['tf', 'mcq', 'match', 'written'], required: true },
  answerWith: { type: String, enum: ['term', 'definition', 'both'], default: 'both' },
  questionCount: { type: Number, default: 20, min: 1, max: 100 },
  showImages: { type: Boolean, default: true },
});

const testSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    setId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySet', required: true },
    config: { type: configSchema, required: true },
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TestQuestion' }],
    currentIndex: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    score: Number,
    startedAt: { type: Date, default: Date.now },
    endedAt: Date,
    isCompleted: { type: Boolean, default: false },
    lastRequestId: String, // idempotency
  },
  { timestamps: true },
);

export default mongoose.model('TestSession', testSessionSchema);
