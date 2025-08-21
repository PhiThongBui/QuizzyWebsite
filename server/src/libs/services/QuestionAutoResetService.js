import Question from '../../models/Question.js';
import cron from 'node-cron';

// Cấu hình thời gian (có thể thay đổi để test)
let AUTO_RESET_MINUTES = 15; // Thay đổi thành 1 hoặc 2 phút để test
const CHECK_INTERVAL_MINUTES = 5; // Kiểm tra mỗi 5 phút

class QuestionAutoResetService {
  constructor() {
    this.timeouts = new Map(); // Lưu trữ timeout instances
    this.isInitialized = false;
  }

  // Khởi tạo service
  initialize() {
    if (this.isInitialized) return;

    // Khởi động cron job để kiểm tra định kỳ
    this.startCronJob();

    // Kiểm tra các câu hỏi đang pending khi service khởi động
    this.checkPendingQuestions();

    this.isInitialized = true;
  }

  // Cron job kiểm tra định kỳ
  startCronJob() {
    // Chạy mỗi 5 phút (có thể điều chỉnh)
    cron.schedule(`*/${CHECK_INTERVAL_MINUTES} * * * *`, async () => {
      await this.checkAndResetExpiredsetExpiredgitlabs();
    });
  }

  // Kiểm tra và reset các câu hỏi đã hết hạn
  async checkAndResetExpiredQuestions() {
    try {
      const cutoffTime = new Date(Date.now() - AUTO_RESET_MINUTES * 60 * 1000);

      // Tìm các câu hỏi in-progress đã assign quá thời gian quy định
      // và chưa có answer hoặc response nào
      const expiredQuestions = await Question.find({
        status: 'in-progress',
        assignedAt: { $lt: cutoffTime },
        $and: [
          {
            $or: [{ 'answer.content': { $exists: false } }, { 'answer.content': null }, { 'answer.content': '' }],
          },
          {
            $or: [{ responses: { $size: 0 } }, { responses: { $exists: false } }],
          },
        ],
      });

      for (const question of expiredQuestions) {
        await this.resetQuestionToOpen(question._id);
      }
    } catch (error) {
      // Silent error handling - có thể implement logging service sau này
    }
  }

  // Kiểm tra các câu hỏi pending khi service khởi động
  async checkPendingQuestions() {
    try {
      const inProgressQuestions = await Question.find({
        status: 'in-progress',
        assignedAt: { $exists: true },
      });

      for (const question of inProgressQuestions) {
        const timeElapsed = Date.now() - new Date(question.assignedAt).getTime();
        const timeRemaining = AUTO_RESET_MINUTES * 60 * 1000 - timeElapsed;

        if (timeRemaining <= 0) {
          // Đã hết hạn, reset ngay
          await this.resetQuestionToOpen(question._id);
        } else {
          // Còn thời gian, schedule timeout
          this.scheduleAutoReset(question._id, timeRemaining);
        }
      }
    } catch (error) {
      // Silent error handling - có thể implement logging service sau này
    }
  }

  // Schedule auto-reset cho một câu hỏi cụ thể
  scheduleAutoReset(questionId, delayMs = AUTO_RESET_MINUTES * 60 * 1000) {
    // Hủy timeout cũ nếu có
    this.cancelAutoReset(questionId);

    const timeoutId = setTimeout(async () => {
      await this.resetQuestionToOpen(questionId);
      this.timeouts.delete(questionId.toString());
    }, delayMs);

    this.timeouts.set(questionId.toString(), timeoutId);
  }

  // Hủy auto-reset cho một câu hỏi
  cancelAutoReset(questionId) {
    const timeoutId = this.timeouts.get(questionId.toString());
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.timeouts.delete(questionId.toString());
    }
  }

  // Reset câu hỏi về trạng thái open
  async resetQuestionToOpen(questionId) {
    try {
      const question = await Question.findById(questionId);

      if (!question) {
        return;
      }

      // Kiểm tra xem câu hỏi đã có answer hoặc response chưa
      const hasAnswer = question.answer && question.answer.content;
      const hasResponses = question.responses && question.responses.length > 0;

      if (hasAnswer || hasResponses) {
        return;
      }

      // Reset về trạng thái open
      await Question.findByIdAndUpdate(questionId, {
        status: 'open',
        assignedTo: null,
        assignedAt: null,
        autoResetScheduled: false,
        lastUpdated: new Date(),
      });

      // Cleanup timeout
      this.cancelAutoReset(questionId);
    } catch (error) {
      // Silent error handling - có thể implement logging service sau này
    }
  }

  // Gọi khi câu hỏi được assign
  onQuestionAssigned(questionId) {
    this.scheduleAutoReset(questionId);
  }

  // Gọi khi câu hỏi có answer hoặc response
  onQuestionResponded(questionId) {
    this.cancelAutoReset(questionId);
  }

  // Gọi khi câu hỏi được resolved
  onQuestionResolved(questionId) {
    this.cancelAutoReset(questionId);
  }

  // Cleanup khi shutdown
  cleanup() {
    this.timeouts.forEach((timeoutId) => {
      clearTimeout(timeoutId);
    });
    this.timeouts.clear();
  }

  // Getter cho thời gian reset (để có thể thay đổi runtime)
  static getAutoResetMinutes() {
    return AUTO_RESET_MINUTES;
  }

  // Setter cho thời gian reset (để test)
  static setAutoResetMinutes(minutes) {
    AUTO_RESET_MINUTES = minutes;
  }
}

// Singleton instance
const questionAutoResetService = new QuestionAutoResetService();

export default questionAutoResetService;
