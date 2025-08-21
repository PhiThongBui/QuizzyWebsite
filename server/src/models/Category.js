import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    subcategories: [
      {
        name: { type: String, required: true, trim: true },
        description: { type: String },
        isDeleted: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
        // Không cần _id: true — mặc định đã có
      },
    ],

    description: { type: String },
    isDeleted: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
  },
  {
    timestamps: true,
  },
);

const Category = mongoose.model('Category', categorySchema);

export default Category;
