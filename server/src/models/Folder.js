import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    studySets: [{ type: mongoose.Schema.Types.ObjectId, ref: 'StudySet' }],
  },
  {
    timestamps: true,
  },
);

export default mongoose.model('Folder', folderSchema);
