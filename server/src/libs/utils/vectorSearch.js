// src/libs/utils/vectorSearch.js
import FaqChunk from '../../models/FaqChunk.js';
import FaqArticle from '../../models/FaqArticle.js';

function cosine(a, b) {
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] ** 2;
    nb += b[i] ** 2;
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-12);
}

/**
 * @returns {Promise<Array<{text:string, faqId:ObjectId, score:number}>>}
 */
export async function searchChunksLocal(queryVector, queryText, k = 5, minScore = 0.2) {
  const docs = await FaqChunk.find({}, { text: 1, faqId: 1, embedding: 1 }).lean();

  const scored = docs.map((d) => ({
    text: d.text,
    faqId: d.faqId,
    score: cosine(queryVector, d.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score >= minScore).slice(0, k);

  if (top.length) return top;

  // fallback regex khi không đủ điểm
  const safe = queryText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(safe, 'i');
  const fallbacks = await FaqArticle.find({ $or: [{ title: regex }, { content: regex }] }, { title: 1, content: 1 })
    .limit(k)
    .lean();

  return fallbacks.map((d) => ({
    text: `${d.title}. ${d.content.slice(0, 400)}`,
    faqId: d._id,
    score: 0.15,
  }));
}
