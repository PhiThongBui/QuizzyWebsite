// src/models/FaqChunk.js
import { Schema, model } from 'mongoose';

const faqChunkSchema = new Schema(
  {
    faqId: { type: Schema.Types.ObjectId, ref: 'FaqArticle', required: true },
    text: { type: String, required: true },
    embedding: { type: [Number], required: true },
  },
  { timestamps: true },
);

// Gợi ý index thường để join nhanh
//Run first node src/libs/utils/buildFaqChunks.js before using this model
faqChunkSchema.index({ faqId: 1 });

export default model('FaqChunk', faqChunkSchema);
