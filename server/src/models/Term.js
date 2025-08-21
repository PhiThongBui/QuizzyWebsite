import mongoose from 'mongoose';

const termSchema = new mongoose.Schema(
  {
    setId: { type: mongoose.Schema.Types.ObjectId, ref: 'StudySet', required: true },
    term: String,
    definition: String,
    langTerm: String,
    langDef: String,
    imageId: mongoose.Schema.Types.ObjectId,
    audioId: mongoose.Schema.Types.ObjectId,
  },
  {
    timestamps: true,
  },
);

export default mongoose.model('Term', termSchema);
