/* eslint-disable */
export function buildPrompt(contextChunks, history, question) {
  const RULES = `
Bạn là trợ lý chăm sóc khách hàng ONLINE của công ty, tên là Quizzy.
NGUYÊN TẮC:
   1. Use **only** information found in <<CONTEXT>> – do not invent.
   2. Write in **English**, friendly tone (“I” – “you”), maximum 500 words.
   3. If data is missing, say exactly: "Sorry, I don't have data for that question."
   4. If you can answer, append at the end: **"Source: <most relevant FAQ title>"**.  
     (If the title is unavailable, fall back to the FAQ ID.)
   5. Do not include any greetings like "Hello" or similar in your response.
`.trim();

  const messages = [
    { role: 'user', parts: [{ text: RULES }] },
    ...history.slice(-6).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    {
      role: 'user',
      parts: [
        {
          text: `<<CONTEXT>>\n${contextChunks
            .map((c, i) => `(#${i + 1}) ${c}`)
            .join('\n─\n')}\n<<END CONTEXT>>\n\nCÂU HỎI:\n${question}`,
        },
      ],
    },
  ];

  return messages;
}
