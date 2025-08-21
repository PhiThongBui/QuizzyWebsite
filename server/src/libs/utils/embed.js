/* eslint-disable */
import { GoogleGenerativeAI } from '@google/generative-ai';
import 'dotenv/config';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY);
const embedModel = genAI.getGenerativeModel({ model: 'embedding-001' });

/**
 * @param {string} text ≤ 8k tokens
 * @returns {Promise<number[]>} vector 768
 */
export async function embed(text) {
  const { embedding } = await embedModel.embedContent({
    content: { parts: [{ text }] },
  });
  return embedding.values;
}
