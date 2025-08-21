import { Schema, model } from 'mongoose';

const msgSchema = new Schema(
  {
    role: { type: String, enum: ['user', 'model'], required: true },
    content: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const chatConversationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'Account' },
  messages: [msgSchema],
  lastActivity: { type: Date, default: Date.now },
});

export default model('ChatConversation', chatConversationSchema);
