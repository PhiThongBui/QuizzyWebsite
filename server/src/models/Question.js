import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subcategory: { type: String },

    title: { type: String, required: true },
    content: { type: String, required: true },

    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },

    status: {
      type: String,
      enum: ['open', 'in-progress', 'resolved'],
      default: 'open',
    },

    answer: {
      content: { type: String },
      answeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
      answeredAt: { type: Date },
    },

    responses: [
      {
        content: { type: String, required: true },
        respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
        respondedAt: { type: Date, default: Date.now },
        isInternal: { type: Boolean, default: false },
        parentResponseId: { type: mongoose.Schema.Types.ObjectId }, // Thêm field này
      },
    ],

    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Account' },
    assignedAt: { type: Date }, // Thêm field để track thời gian assign
    resolvedAt: { type: Date },
    lastUpdated: { type: Date, default: Date.now },
    unread: { type: Boolean, default: true },

    // Thêm field để tracking admin response
    hasAdminResponse: { type: Boolean, default: false },

    // Thêm field để tracking auto-reset
    autoResetScheduled: { type: Boolean, default: false },
    resetTimeoutId: { type: String }, // Để lưu timeout ID nếu cần cancel

    // Thêm field để theo dõi lần cuối user response
    lastUserResponseAt: { type: Date },
  },
  { timestamps: true },
);

questionSchema.virtual('responseCount').get(function () {
  return this.responses ? this.responses.length : 0;
});

// Virtual để đếm admin responses và user responses
questionSchema.virtual('adminResponseCount').get(function () {
  if (!this.responses) return 0;
  return this.responses.filter((response) => {
    // Assume admin responses are internal or from assigned users
    return response.isInternal || (this.assignedTo && response.respondedBy.equals(this.assignedTo));
  }).length;
});

questionSchema.virtual('userResponseCount').get(function () {
  if (!this.responses) return 0;
  return this.responses.filter((response) => {
    // User responses are from the question owner
    return response.respondedBy.equals(this.userId);
  }).length;
});

// Middleware để cập nhật lastUpdated và hasAdminResponse khi có thay đổi
questionSchema.pre('save', function (next) {
  this.lastUpdated = new Date();

  // Update hasAdminResponse if there's an answer
  if (this.answer && this.answer.content) {
    this.hasAdminResponse = true;
  }

  // Update lastUserResponseAt if there are user responses
  if (this.responses && this.responses.length > 0) {
    const userResponses = this.responses.filter((response) => response.respondedBy.equals(this.userId));
    if (userResponses.length > 0) {
      this.lastUserResponseAt = userResponses[userResponses.length - 1].respondedAt;
    }
  }

  next();
});

// Index để tối ưu query
questionSchema.index({ userId: 1, status: 1 });
questionSchema.index({ assignedTo: 1, status: 1 });
questionSchema.index({ createdAt: -1 });
questionSchema.index({ priority: 1, status: 1 });
questionSchema.index({ assignedAt: 1, status: 1 }); // Index cho auto-reset query
questionSchema.index({ hasAdminResponse: 1, status: 1 }); // Index cho admin response tracking

const Question = mongoose.model('Question', questionSchema);

export default Question;
