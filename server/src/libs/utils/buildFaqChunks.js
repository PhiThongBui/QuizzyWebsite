/* eslint-disable */
import 'dotenv/config';
import mongoose from 'mongoose';
import FaqArticle from '../../models/FaqArticle.js';
import FaqChunk from '../../models/FaqChunk.js';
import { embed } from './embed.js';

const maxLen = 1500;
const MONGO_URI = process.env.MONGO_URI; // mongodb://localhost:27017/yourdb

(async () => {
  await mongoose.connect(MONGO_URI);

  const faqs = await FaqArticle.find({ isDeleted: false }).lean();

  for (const faq of faqs) {
    // cắt 1 chunk đầu chứa title + full content, sau đó cắt tiếp từng khúc max 1500 ký tự
    const parts = [`${faq.title}. ${faq.content}`, ...(faq.content.match(new RegExp(`.{1,${maxLen}}`, 'gs')) || [])];

    for (const text of parts) {
      await FaqChunk.create({
        faqId: faq._id,
        text,
        embedding: await embed(text),
      });
    }
    console.log(`→ built chunks for: ${faq.title}`);
  }

  console.log('✓ DONE');
  process.exit(0);
})();
