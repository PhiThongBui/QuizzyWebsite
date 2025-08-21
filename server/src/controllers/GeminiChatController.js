/* eslint-disable */
import { GoogleGenerativeAI } from '@google/generative-ai';
import ChatConversation from '../models/ChatConversation.js';
import FaqArticle from '../models/FaqArticle.js';
import { embed } from '../libs/utils/embed.js';
import { buildPrompt } from '../libs/utils/promptBuilder.js';
import { searchChunksLocal } from '../libs/utils/vectorSearch.js';
const AI_NAME = 'Quizzy';
const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY);
const chatModel = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

export async function startConversation(req, res) {
  // Lấy userId từ middleware auth
  const userId = req.account?.id;
  if (!userId) return res.status(401).json({ error: 'Unauthorized: missing userId' });
  const conv = await ChatConversation.create({ userId, messages: [] });
  res.json({ conversationId: conv._id });
}

export async function sendMessage(req, res) {
  const { id } = req.params;
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).send('text required');

  const conv = await ChatConversation.findById(id);
  if (!conv) return res.status(404).send('conversation not found');

  // 1. search
  const queryVec = await embed(text);
  const chunks = await searchChunksLocal(queryVec, text);

  // 2. handle no data
  if (!chunks.length) {
    const reply = 'Sorry, Quizzy doesn’t have data for that question yet.';
    conv.messages.push({ role: 'user', content: text });
    conv.messages.push({ role: 'model', content: reply });
    await conv.save();
    return res.json({ answer: reply, sources: [] });
  }

  // 3. build prompt + call Gemini
  const prompt = buildPrompt(
    chunks.map((c) => c.text),
    conv.messages,
    text,
  );

  const gemRes = await chatModel.generateContent({ contents: prompt });
  const answer = gemRes.response.text();

  // 4. persist + reply
  conv.messages.push({ role: 'user', content: text });
  conv.messages.push({ role: 'model', content: answer });
  conv.lastActivity = new Date();
  await conv.save();

  const titles = await FaqArticle.find({ _id: { $in: chunks.map((c) => c.faqId) } }, { title: 1 }).lean();

  res.json({ answer, sources: titles.map((t) => t.title) });
}
