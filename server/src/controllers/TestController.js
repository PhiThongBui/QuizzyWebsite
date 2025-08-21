/* eslint-disable */
import mongoose from 'mongoose';
import TestSession from '../models/TestSession.js';
import TestQuestion from '../models/TestQuestion.js';
import { generateTestQuestions, shuffle } from '../libs/services/TestGenerator.js';

/* -------------------------------------------------------------------------- */
/*  1.  Tạo phiên thi mới                                                    */
/* -------------------------------------------------------------------------- */
export async function createTestSession(req, res) {
  try {
    const { setId, config } = req.body;
    if (!setId) return res.status(400).json({ error: 'Missing setId' });

    const userId = req.account.id;

    // Tạo session + sinh đề
    const session = new TestSession({ userId, setId, config });
    const questionIds = await generateTestQuestions({ setId, config, sessionId: session._id });

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      return res.status(400).json({ error: 'Không đủ dữ liệu để tạo đề kiểm tra.' });
    }

    session.questionIds = questionIds;
    await session.save();

    res.status(201).json({ sessionId: session._id, questionIds });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

/* -------------------------------------------------------------------------- */
/*  2.  Lấy toàn bộ câu hỏi – TRẢ VỀ ĐÚNG FORMAT FE CẦN                      */
/* -------------------------------------------------------------------------- */
export async function getAllTestQuestions(req, res) {
  try {
    const { sid } = req.params;
    const session = await TestSession.findById(sid)
      .populate({
        path: 'questionIds',
        populate: { path: 'termId', select: 'term definition' },
      })
      .lean();

    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (session.userId.toString() !== req.account.id.toString()) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { answerWith = 'both' } = session.config || {};
    const tfOptions = ['True', 'False'];

    /* ---- gom question match theo group ---- */
    const matchBuckets = {};
    const formatted = [];

    session.questionIds.forEach((q) => {
      const term = q.termId?.term || '';
      const definition = q.termId?.definition || '';

      /* ---------- TRUE / FALSE ---------- */
      if (q.questionType === 'tf') {
        const isCorrectPair = q.correctIdx === 0;
        let displayDefinition = definition;
        if (!isCorrectPair) {
          const otherDefs = session.questionIds
            .filter((qq) => qq.termId && qq.termId._id.toString() !== q.termId._id.toString())
            .map((qq) => qq.termId.definition)
            .filter(Boolean);

          if (otherDefs.length) {
            displayDefinition = shuffle(otherDefs)[0];
          }
        }
        formatted.push({
          id: q._id,
          type: 'true-false',
          question: 'Select answer:',
          options: tfOptions,
          correctAnswer: isCorrectPair ? 'True' : 'False',
          term,
          definition: displayDefinition,
          isCorrectPair,
        });
        return;
      }

      /* ---------- MULTIPLE CHOICE ---------- */
      if (q.questionType === 'mcq') {
        const askDef = q.promptSide === 'term';
        const questionText = askDef ? `What is the definition of: "${term}"?` : `What is the term for: "${definition}"?`;

        const correctAnswer = askDef ? definition : term;

        formatted.push({
          id: q._id,
          type: 'multiple-choice',
          question: questionText,
          options: q.options,
          correctAnswer,
        });
        return;
      }

      /* ---------- WRITTEN ---------- */
      if (q.questionType === 'written') {
        const askDef = q.promptSide === 'term';
        const questionText = askDef ? `Provide the definition of: "${term}"?` : `Provide the term for: "${definition}"?`;

        const correctAnswer = (askDef ? definition : term).toLowerCase().trim();

        formatted.push({
          id: q._id,
          type: 'written',
          question: questionText,
          correctAnswer,
        });
        return;
      }

      /* ---------- MATCHING (gom 10 cặp) ---------- */
      if (q.questionType === 'match') {
        if (!matchBuckets[q.pairGroup]) matchBuckets[q.pairGroup] = [];
        matchBuckets[q.pairGroup].push({ term, definition });
      }
    });

    /* ---- convert mỗi bucket thành 1 câu matching ---- */
    Object.entries(matchBuckets).forEach(([groupKey, pairs]) => {
      // ghép id để FE phân biệt
      const qId = `match-${groupKey}`;
      const matchingPairs = pairs.map((p, idx) => ({
        left: p.term,
        right: p.definition,
        id: `pair-${idx}`,
      }));

      // Shuffle right column để tránh trùng khớp sẵn
      const shuffledRight = shuffle(matchingPairs.map((p) => p.right));
      const displayPairs = matchingPairs.map((p, idx) => ({
        ...p,
        right: shuffledRight[idx],
      }));

      // Đáp án đúng
      const correctAnswerObj = pairs.reduce((acc, p) => {
        acc[p.term] = p.definition;
        return acc;
      }, {});

      formatted.push({
        id: qId,
        type: 'matching',
        question: 'Match the following terms with their definitions:',
        matchingPairs: displayPairs,
        correctAnswer: JSON.stringify(correctAnswerObj),
      });
    });

    return res.json({ questions: formatted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

/* -------------------------------------------------------------------------- */
/*  3.  Chấm điểm từng câu hỏi – GIỮ NGUYÊN                                   */
/*      (FE có thể chuyển sang gọi API này nếu muốn chấm server-side)         */
/* -------------------------------------------------------------------------- */
export async function answerTestQuestion(req, res) {
  try {
    const { sid } = req.params;
    const { questionId, payload, requestId } = req.body;

    const session = await TestSession.findById(sid);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (session.userId + '' !== req.account?.id + '') return res.status(403).json({ error: 'Forbidden' });
    if (session.lastRequestId === requestId) {
      return res.status(200).json({ isCorrect: null, nextIndex: session.currentIndex });
    }

    const question = await TestQuestion.findById(questionId);
    if (!question) return res.status(404).json({ error: 'Question not found' });

    let isCorrect = false;
    if (question.questionType === 'tf' || question.questionType === 'mcq') {
      isCorrect = payload.chosenIdx === question.correctIdx;
      question.chosenIdx = payload.chosenIdx;
    } else if (question.questionType === 'written') {
      const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');
      isCorrect = norm(payload.chosenAnswer) === norm(question[question.answerSide]);
      question.chosenAnswer = payload.chosenAnswer;
    } else if (question.questionType === 'match') {
      isCorrect = payload.matchedPairs === payload.totalPairs;
    }

    question.isCorrect = isCorrect;
    question.answeredAt = new Date();
    await question.save();

    // cập nhật session
    if (isCorrect) session.correctCount++;
    session.currentIndex++;
    session.lastRequestId = requestId;
    await session.save();

    res.json({ isCorrect, nextIndex: session.currentIndex });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

/* -------------------------------------------------------------------------- */
/*  4.  Kết thúc & 5.  Lấy kết quả – GIỮ NGUYÊN                               */
/* -------------------------------------------------------------------------- */
// -----------------------------------------------------------------------------
// PUT /api/tests/:sid/finish – kết thúc bài làm
// -----------------------------------------------------------------------------
export async function finishTestSession(req, res) {
  try {
    const { sid } = req.params;
    const { requestId } = req.body;
    const session = await TestSession.findById(sid);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (session.userId + '' !== req.account.id + '') return res.status(403).json({ error: 'Forbidden' });
    if (session.lastRequestId === requestId)
      return res
        .status(200)
        .json({ score: session.score, correct: session.correctCount, total: session.questionIds.length });

    session.endedAt = new Date();
    session.isCompleted = true;
    session.score = Math.round((session.correctCount / session.questionIds.length) * 100);
    session.lastRequestId = requestId;
    await session.save();

    res.json({ score: session.score, correct: session.correctCount, total: session.questionIds.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// -----------------------------------------------------------------------------
// GET /api/tests/:sid/results – kết quả chi tiết
// -----------------------------------------------------------------------------
export async function getTestResults(req, res) {
  try {
    const { sid } = req.params;
    const session = await TestSession.findById(sid);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (session.userId + '' !== req.account.id + '') return res.status(403).json({ error: 'Forbidden' });

    const questions = await TestQuestion.find({ sessionId: sid });
    res.json({ questions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
