import mongoose from 'mongoose';

const RevisionSchema = new mongoose.Schema({
  version: { type: Number, required: true },
  date: { type: Date, required: true, default: Date.now },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
  policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'StaticPage', required: true },
});

export default mongoose.model('PolicyRevision', RevisionSchema);
