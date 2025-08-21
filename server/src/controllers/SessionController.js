import Term from '../models/Term.js';
import StudySession from '../models/StudySession.js';

export const startSession = async (req, res) => {
  try {
    const { setId, mode = 'flashcard' } = req.body;

    // Chỉ tạo session cho chế độ Flashcards
    if (mode !== 'flashcard') {
      return res.status(400).json({
        error: 'Session is supported only for Flashcards mode. Other modes operate independently.',
      });
    }

    // 1. Lấy danh sách thẻ trong set
    const terms = await Term.find({ setId }).lean();
    if (!terms || terms.length === 0) {
      return res.status(404).json({ error: 'No terms found in this set.' });
    }

    // 2. Kiểm tra có session chưa hoàn thành nào không (trong vòng 24h)
    const existingSession = await StudySession.findOne({
      userId: req.account.id,
      setId,
      studyMode: 'flashcard', // Chỉ tìm session flashcard
      isCompleted: false,
      startedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // Chỉ kiểm tra session trong 24h gần nhất
    }).sort({ startedAt: -1 }); // Lấy session mới nhất

    // Nếu tìm thấy session chưa hoàn thành, tiếp tục session đó
    if (existingSession) {
      // Lấy thông tin term hiện tại
      const currentTerm = await Term.findById(existingSession.termsOrder[existingSession.currentPosition]);

      return res.json({
        sessionId: existingSession._id,
        currentTerm,
        totalTerms: existingSession.termsOrder.length,
        currentPosition: existingSession.currentPosition,
        cardsStudied: existingSession.cardsStudied.length,
        isResumed: true, // Thêm flag để client biết đây là session được tiếp tục
      });
    }

    // 3. Nếu không có session nào dở dang, tạo session mới
    // Sử dụng thứ tự gốc của terms, không shuffle

    // Tạo session mới
    const session = await StudySession.create({
      userId: req.account.id,
      setId,
      studyMode: 'flashcard', // Luôn là flashcard
      termsOrder: terms.map((t) => t._id),
      currentPosition: 0,
      cardsStudied: [],
      isCompleted: false,
    });

    return res.json({
      sessionId: session._id,
      currentTerm: terms[0], // Sử dụng thẻ đầu tiên theo thứ tự gốc
      totalTerms: terms.length,
      currentPosition: session.currentPosition,
      cardsStudied: session.cardsStudied.length,
      isResumed: false,
    });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Failed to start study session' });
  }
};

// API mới: Cập nhật session khi user học xong một thẻ
export const updateSessionProgress = async (req, res) => {
  try {
    const { sessionId, termId, action } = req.body; // action: 'next', 'previous', 'study_completed'

    if (!sessionId || !termId) {
      return res.status(400).json({ error: 'Missing sessionId or termId' });
    }

    const session = await StudySession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Kiểm tra quyền truy cập
    if (session.userId.toString() !== req.account.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Xử lý hành động
    switch (action) {
      case 'next':
        // Chỉ cập nhật cardsStudied trong trường hợp next
        if (!session.cardsStudied.includes(termId)) {
          session.cardsStudied.push(termId);
        }

        if (session.currentPosition < session.termsOrder.length - 1) {
          session.currentPosition += 1;
        } else {
          // Đã đến thẻ cuối cùng
          session.isCompleted = true;
          session.endedAt = new Date();
        }
        break;

      case 'previous':
        // Với previous, ta không thêm vào cardsStudied
        // Và nếu thẻ hiện tại đang ở trong cardsStudied, ta sẽ loại bỏ nó để giảm progress
        if (session.currentPosition > 0) {
          // Lấy ID của thẻ hiện tại để xóa khỏi cardsStudied nếu cần
          const currentTermId = session.termsOrder[session.currentPosition]?.toString();

          // Nếu đây là thẻ cuối cùng được học, xóa nó khỏi cardsStudied
          if (currentTermId && session.cardsStudied.includes(currentTermId)) {
            const lastIndex = session.cardsStudied.lastIndexOf(currentTermId);
            if (lastIndex !== -1) {
              session.cardsStudied.splice(lastIndex, 1);
            }
          }

          // Giảm vị trí hiện tại
          session.currentPosition -= 1;

          // Đảm bảo isCompleted = false khi quay lại thẻ trước
          session.isCompleted = false;
        }
        break;

      case 'study_completed':
        session.isCompleted = true;
        session.endedAt = new Date();
        break;

      default:
        return res.status(400).json({ error: 'Invalid action' });
    }

    await session.save();

    // Lấy term hiện tại sau khi update
    const terms = await Term.find({ setId: session.setId }).lean();
    const orderedTerms = session.termsOrder
      .map((termId) => terms.find((t) => t._id.toString() === termId.toString()))
      .filter(Boolean);

    const currentTerm = orderedTerms[session.currentPosition];

    // Tính toán progress dựa trên currentPosition thay vì cardsStudied.length
    // để đảm bảo progress giảm khi nhấn previous
    const positionBasedProgress = Math.round(((session.currentPosition + 1) / orderedTerms.length) * 100);
    const studiedBasedProgress = Math.round((session.cardsStudied.length / orderedTerms.length) * 100);

    // Sử dụng progress dựa trên position khi action là previous
    const progress = action === 'previous' ? positionBasedProgress : studiedBasedProgress;

    res.json({
      sessionId: session._id,
      currentTerm,
      currentPosition: session.currentPosition,
      totalTerms: orderedTerms.length,
      cardsStudied: session.cardsStudied.length,
      isCompleted: session.isCompleted,
      progress: progress,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// API mới: Lấy trạng thái session hiện tại
export const getSessionStatus = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await StudySession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Kiểm tra quyền truy cập
    if (session.userId.toString() !== req.account.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Lấy thông tin terms
    const terms = await Term.find({ setId: session.setId }).lean();
    const orderedTerms = session.termsOrder
      .map((termId) => terms.find((t) => t._id.toString() === termId.toString()))
      .filter(Boolean);

    const currentTerm = orderedTerms[session.currentPosition];

    res.json({
      sessionId: session._id,
      currentTerm,
      currentPosition: session.currentPosition,
      totalTerms: orderedTerms.length,
      cardsStudied: session.cardsStudied.length,
      isCompleted: session.isCompleted,
      progress: Math.round((session.cardsStudied.length / orderedTerms.length) * 100),
      studyMode: session.studyMode,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// API mới: Hoàn thành session
export const completeSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { totalCardsStudied, timeSpent } = req.body; // Thời gian học (tính bằng giây)

    const session = await StudySession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Kiểm tra quyền truy cập
    if (session.userId.toString() !== req.account.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Cập nhật session
    session.isCompleted = true;
    session.endedAt = new Date();

    // Nếu có thông tin bổ sung từ client
    if (totalCardsStudied && totalCardsStudied > session.cardsStudied.length) {
      session.cardsStudied = session.termsOrder.slice(0, totalCardsStudied);
    }

    await session.save();

    res.json({
      sessionId: session._id,
      isCompleted: session.isCompleted,
      cardsStudied: session.cardsStudied.length,
      totalTerms: session.termsOrder.length,
      timeSpent: timeSpent || null,
      completedAt: session.endedAt,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
