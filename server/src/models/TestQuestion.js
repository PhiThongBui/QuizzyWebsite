import mongoose from 'mongoose';

const testQuestionSchema = new mongoose.Schema(
  {
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'TestSession', required: true },
    termId: { type: mongoose.Schema.Types.ObjectId, ref: 'Term', required: true },
    questionType: { type: String, enum: ['tf', 'mcq', 'match', 'written'], required: true },
    promptSide: { type: String, enum: ['term', 'definition'], required: true },
    answerSide: { type: String, enum: ['term', 'definition'], required: true },
    // tf / mcq
    options: [String],
    correctIdx: Number,
    // match
    pairGroup: Number,
    // user result
    chosenAnswer: String,
    chosenIdx: Number,
    isCorrect: Boolean,
    timeSpentMs: Number,
    answeredAt: Date,
  },
  { timestamps: true },
);

testQuestionSchema.index({ sessionId: 'hashed' });

export default mongoose.model('TestQuestion', testQuestionSchema);
