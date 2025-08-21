import mongoose from 'mongoose';

const FaqArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    subcategory: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    views: { type: Number, default: 0 },
    viewTracker: {
      type: Map,
      of: {
        lastViewedAt: { type: Date, required: true },
        viewCount: { type: Number, default: 1 },
      },
      default: new Map(),
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Method để tăng view với throttling 2 phút
FaqArticleSchema.methods.incrementView = async function (userIdentifier) {
  const now = new Date();
  const twoMinutesAgo = new Date(now.getTime() - 2 * 60 * 1000); // 2 phút trước

  // Lấy thông tin view tracking của user này
  const userViewData = this.viewTracker.get(userIdentifier);

  // Nếu chưa có data hoặc đã qua 2 phút kể từ lần view cuối
  if (!userViewData || userViewData.lastViewedAt < twoMinutesAgo) {
    // Tăng tổng số view
    this.views += 1;

    // Cập nhật view tracker cho user này
    this.viewTracker.set(userIdentifier, {
      lastViewedAt: now,
      viewCount: userViewData ? userViewData.viewCount + 1 : 1,
    });

    // Lưu vào database
    await this.save();

    return {
      viewIncremented: true,
      currentViews: this.views,
      message: 'View count increased',
    };
  }

  return {
    viewIncremented: false,
    currentViews: this.views,
    message: 'View not incremented - within 2 minute cooldown period',
    timeUntilNextView: Math.ceil((userViewData.lastViewedAt.getTime() + 2 * 60 * 1000 - now.getTime()) / 1000), // seconds
  };
};

// Index để tối ưu hóa query
FaqArticleSchema.index({ views: -1 });
FaqArticleSchema.index({ categoryId: 1, views: -1 });
FaqArticleSchema.index({ createdAt: -1 });

const FaqArticle = mongoose.models.FaqArticle || mongoose.model('FaqArticle', FaqArticleSchema);

export default FaqArticle;
