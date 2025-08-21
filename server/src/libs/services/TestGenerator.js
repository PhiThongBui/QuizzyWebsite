/* eslint-disable */
import mongoose from 'mongoose';
import Term from '../../models/Term.js';
import TestQuestion from '../../models/TestQuestion.js';

/* ---------- util shuffle (ES6 Fisher–Yates) ---------- */
export function shuffle(arr = []) {
  const clone = [...arr];
  for (let i = clone.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

export async function generateTestQuestions({ setId, config, sessionId }) {
  const terms = await Term.find({ setId }).lean();
  let questionCount = Math.min(config.questionCount, terms.length);
  const questionTypes = config.questionTypes;
  if (!questionTypes.length) return [];

  // Chuẩn bị term random
  let availableTerms = shuffle(terms);
  let usedTermIds = new Set();
  let questions = [];
  let matchGroups = [];
  let matchGroupId = 1;
  let minPairsPerMatch = 2;
  let maxPairsPerMatch = 10;

  // Số slot còn lại để sinh matching (dùng cho gom cặp)
  let slotsLeft = questionCount;
  let termIdx = 0;

  // Đếm số term còn lại để sinh matching
  let unusedTerms = [...availableTerms];

  // 1. Sinh từng slot random loại
  for (let i = 0; i < questionCount; i++) {
    // Nếu chỉ còn đủ term cho matching thì ép matching
    let canMatch = questionTypes.includes('match') && unusedTerms.length >= minPairsPerMatch;
    let possibleTypes = questionTypes.filter((t) => t !== 'match' || canMatch);
    if (!possibleTypes.length) break;
    let qType = shuffle(possibleTypes)[0];

    if (qType === 'match') {
      // Số cặp cho câu này: random từ min đến max, không vượt quá số term còn lại, không vượt quá số slot còn lại * maxPairsPerMatch
      let maxPairs = Math.min(maxPairsPerMatch, unusedTerms.length - (slotsLeft - 1) * minPairsPerMatch);
      let pairsThis = Math.max(
        minPairsPerMatch,
        Math.floor(Math.random() * (maxPairs - minPairsPerMatch + 1)) + minPairsPerMatch,
      );
      if (unusedTerms.length < pairsThis) pairsThis = unusedTerms.length;
      let groupTerms = unusedTerms.splice(0, pairsThis);
      matchGroups.push({
        sessionId,
        questionType: 'match',
        promptSide: 'term',
        answerSide: 'definition',
        pairGroup: matchGroupId++,
        matchPairs: groupTerms.map((t) => ({ termId: t._id })),
      });
      slotsLeft--;
    } else {
      // Loại khác
      let term = null;
      // Lấy term chưa dùng cho loại này
      for (let j = 0; j < unusedTerms.length; j++) {
        if (!usedTermIds.has(unusedTerms[j]._id + '')) {
          term = unusedTerms[j];
          usedTermIds.add(term._id + '');
          break;
        }
      }
      // Nếu hết term chưa dùng, lấy lại từ đầu
      if (!term) {
        term = unusedTerms[0];
      }
      if (!term) break;
      const q = (() => {
        let promptSide = 'term',
          answerSide = 'definition';
        if (config.answerWith === 'term') {
          promptSide = 'definition';
          answerSide = 'term';
        } else if (config.answerWith === 'definitions') {
          promptSide = 'term';
          answerSide = 'definition';
        } else if (config.answerWith === 'both') {
          if (Math.random() < 0.5) [promptSide, answerSide] = ['term', 'definition'];
          else [promptSide, answerSide] = ['definition', 'term'];
        }
        if (qType === 'tf') {
          const allowFalse = terms.length > 1;
          const isCorrect = allowFalse ? Math.random() < 0.5 : true;
          const options = ['True', 'False'];
          const correctIdx = isCorrect ? 0 : 1;
          return {
            sessionId,
            termId: term._id,
            questionType: 'tf',
            promptSide,
            answerSide,
            options,
            correctIdx,
          };
        } else if (qType === 'mcq') {
          const otherTerms = terms.filter((t) => t._id + '' !== term._id + '');
          const distractorTerms = shuffle(otherTerms).slice(0, Math.min(3, otherTerms.length));
          if (distractorTerms.length === 0) return null;
          const distractors = distractorTerms.map((t) => t[answerSide]);
          const correct = term[answerSide];
          const options = shuffle([correct, ...distractors]);
          const correctIdx = options.indexOf(correct);
          return {
            sessionId,
            termId: term._id,
            questionType: 'mcq',
            promptSide,
            answerSide,
            options,
            correctIdx,
          };
        } else if (qType === 'written') {
          return {
            sessionId,
            termId: term._id,
            questionType: 'written',
            promptSide,
            answerSide,
          };
        }
        return null;
      })();
      if (q) {
        questions.push(q);
        slotsLeft--;
      }
    }
  }

  // Chuyển matchGroups thành các TestQuestion cho DB
  let matchTestQuestions = [];
  for (let mq of matchGroups) {
    for (let pair of mq.matchPairs) {
      matchTestQuestions.push({
        sessionId: mq.sessionId,
        termId: pair.termId,
        questionType: 'match',
        promptSide: mq.promptSide,
        answerSide: mq.answerSide,
        pairGroup: mq.pairGroup,
      });
    }
  }

  const finalQuestions = shuffle([...questions, ...matchTestQuestions]);
  if (!finalQuestions.length) return [];
  const inserted = await TestQuestion.insertMany(finalQuestions);
  return inserted.map((q) => q._id);
}
