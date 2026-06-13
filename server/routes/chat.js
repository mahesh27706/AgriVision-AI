import { GoogleGenerativeAI } from '@google/generative-ai';
import express from 'express';

const router = express.Router();
const MODEL = 'gemini-2.5-flash-lite';

function createGeminiModel(systemInstruction) {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_key_here') {
    throw new Error('Missing GEMINI_API_KEY. Add your key to server/.env.');
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({
    model: MODEL,
    systemInstruction
  });
}

function buildSystemPrompt(cropName, farmDetails) {
  return `You are an expert agricultural advisor. The farmer has selected ${cropName}. Their location is ${farmDetails.location}, soil type is ${farmDetails.soilType}, season is ${farmDetails.season}, land size is ${farmDetails.landSize} acres, water availability is ${farmDetails.waterAvailability}. Give highly specific, practical advice for their exact situation. Be concise and use bullet points where helpful.`;
}

function normalizeHistory(conversationHistory = []) {
  return conversationHistory
    .filter((message) => ['user', 'assistant'].includes(message.role) && message.content)
    .map((message) => ({
      role: message.role,
      content: String(message.content)
    }));
}

async function getChatReply({ message, cropName, farmDetails, conversationHistory }) {
  const model = createGeminiModel(buildSystemPrompt(cropName, farmDetails));
  const chat = model.startChat({
    history: normalizeHistory(conversationHistory).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }))
  });

  const result = await chat.sendMessage(String(message));
  return result.response.text().trim();
}

router.post('/message', async (req, res) => {
  try {
    const { message, cropName, farmDetails, conversationHistory = [] } = req.body;

    if (!message || !cropName || !farmDetails) {
      return res.status(400).json({ error: 'Please provide message, cropName, and farmDetails.' });
    }

    const reply = await getChatReply({
      message,
      cropName,
      farmDetails,
      conversationHistory
    });

    return res.json({ reply });
  } catch (error) {
    console.error('Chat message error:', error);
    return res.status(500).json({ error: error.message || 'Unable to get farming advice.' });
  }
});

export default router;
