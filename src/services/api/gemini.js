import Groq from 'groq-sdk';

const client = new Groq({
    apiKey: 'YOUR_GROQ_API_KEY',
    dangerouslyAllowBrowser: true,
});

export const generateLesson = async (language, topic, level) => {
    try {
        const response = await client.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'user',
                    content: `Create a short ${level} level ${language} language lesson about "${topic}". 
          Include 3 example sentences with translations and a brief explanation.`,
                },
            ],
        });
        return response.choices[0].message.content;
    } catch (error) {
        console.error('Groq Error:', error.message);
        return `Error: ${error.message}`;
    }
};

export const evaluateSpeech = async (language, expected, actual) => {
    try {
        const response = await client.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'user',
                    content: `A student learning ${language} was supposed to say: "${expected}". 
          They said: "${actual}". Give brief, encouraging feedback on their pronunciation and accuracy.`,
                },
            ],
        });
        return response.choices[0].message.content;
    } catch (error) {
        console.error('Groq Error:', error.message);
        return `Error: ${error.message}`;
    }
};

export const generateQuizQuestion = async (language, level) => {
    try {
        const response = await client.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {
                    role: 'user',
                    content: `Generate a multiple choice ${level} level ${language} language quiz question.
          Respond in this exact JSON format with no extra text:
          {"question": "...", "options": ["...", "...", "...", "..."], "correct": "..."}`,
                },
            ],
        });
        const text = response.choices[0].message.content;
        const cleaned = text.replace(/\`\`\`json|\`\`\`/g, '').trim();
        return JSON.parse(cleaned);
    } catch (error) {
        console.error('Groq Error:', error.message);
        return null;
    }
};