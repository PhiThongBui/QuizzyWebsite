import mongoose from 'mongoose';

const adPageSchema = new mongoose.Schema(
  {
    value: { type: String, required: true, unique: true }, // ví dụ: 'dashboard'
    label: { type: String, required: true }, // ví dụ: 'Dashboard'
    positions: [
      {
        value: { type: Number, required: true },
        label: { type: String, required: true },
      },
    ],
  },
  {
    timestamps: true, // tạo createdAt & updatedAt tự động
  },
);

export default mongoose.model('AdPage', adPageSchema);
