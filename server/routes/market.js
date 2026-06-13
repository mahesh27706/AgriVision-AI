import { GoogleGenerativeAI } from '@google/generative-ai';
import express from 'express';

const router = express.Router();
const MODEL = 'gemini-2.5-flash-lite';

function createGeminiModel() {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_key_here') {
    throw new Error('Missing GEMINI_API_KEY. Add your key to server/.env.');
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: MODEL });
}

function buildMarketPrompt({ cropName, location, season }) {
  const today = new Date().toISOString().slice(0, 10);

  return `
You are an agricultural market analyst for Indian farmers. Analyze market pricing for:

Crop: ${cropName}
Location: ${location}
Season: ${season}
Analysis date: ${today}

Create a realistic market outlook using typical mandi behavior, MSP context where applicable, seasonal demand, harvest timing, export demand, and weather/supply risks. Use recent six-month labels in priceHistory.

Suggest direct selling opportunities (buyers with realistic Indian phone numbers, e.g. +91 98XXX XXXXX) and storage facilities (cold storage warehouses with realistic phone numbers, capacities, and rates) relevant to this location.
Determine if storing is recommended (shouldStore = true) if the future harvest prediction is significantly higher than the current average price.

Return ONLY this JSON shape. Do not include markdown, code fences, comments, or extra text:
{
  "currentPrice": {
    "min": 1800,
    "max": 2200,
    "average": 2000,
    "unit": "₹ per quintal"
  },
  "priceHistory": [
    { "month": "Jan 2026", "price": 1850 },
    { "month": "Feb 2026", "price": 1920 },
    { "month": "Mar 2026", "price": 2100 },
    { "month": "Apr 2026", "price": 1980 },
    { "month": "May 2026", "price": 2050 },
    { "month": "Jun 2026", "price": 2000 }
  ],
  "harvestPrediction": {
    "predictedPrice": 2350,
    "confidence": "High",
    "trend": "Bullish",
    "reasoning": "2-3 sentence explanation of why the price is expected to move this way by harvest time"
  },
  "demandFactors": [
    "Factor 1",
    "Factor 2"
  ],
  "riskFactors": [
    "Risk 1",
    "Risk 2"
  ],
  "mspPrice": 2015,
  "exportDemand": "High",
  "shouldStore": true,
  "storageRecommendation": "Detailed advice recommending whether the farmer should sell now or store in cold storage for future gains.",
  "sellingPlaces": [
    {
      "name": "APMC Mandi (Location)",
      "buyerName": "Suresh Kumar (Mandi Trader)",
      "phone": "+91 94412 34567",
      "price": "₹2,100 per quintal"
    },
    {
      "name": "Local Agri-Retail Hub",
      "buyerName": "Rajesh Patel (Wholesaler)",
      "phone": "+91 98765 43210",
      "price": "₹2,150 per quintal"
    }
  ],
  "storagePlaces": [
    {
      "name": "Krishi Cold Storage Warehouse",
      "location": "Mandi Road Industrial Area",
      "phone": "+91 91234 56789",
      "capacityPrice": "₹50 per bag/month (1000 bags capacity available)"
    },
    {
      "name": "National Agro Warehouse Co.",
      "location": "National Highway Bypass",
      "phone": "+91 93210 98765",
      "capacityPrice": "₹45 per quintal/month"
    }
  ]
}
`.trim();
}

async function getGeminiText(prompt) {
  const model = createGeminiModel();
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}

function extractJSON(text) {
  // Remove markdown code fences
  let cleaned = text.replace(/^```(?:json)?\s*/gm, '').replace(/\s*```$/gm, '');
  
  // Try to find JSON object if there's extra text
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }
  
  return cleaned.trim();
}

async function requestMarketJson(prompt) {
  const firstResponse = await getGeminiText(prompt);
  const cleanedFirst = extractJSON(firstResponse);

  try {
    return JSON.parse(cleanedFirst);
  } catch (firstError) {
    const retryPrompt = `${prompt}

IMPORTANT: Return ONLY raw JSON object. NO markdown code blocks, NO backticks, NO 'json' prefix, NO extra text. Start with { and end with }`;
    const retryResponse = await getGeminiText(retryPrompt);
    const cleanedRetry = extractJSON(retryResponse);

    try {
      return JSON.parse(cleanedRetry);
    } catch (retryError) {
      retryError.message = `Gemini returned invalid market JSON after retry: ${retryError.message}`;
      throw retryError;
    }
  }
}

router.post('/analyze', async (req, res) => {
  try {
    const { cropName, location, season } = req.body;

    if (!cropName || !location || !season) {
      return res.status(400).json({ error: 'Please provide cropName, location, and season.' });
    }

    const prompt = buildMarketPrompt({ cropName, location, season });
    const marketAnalysis = await requestMarketJson(prompt);

    return res.json(marketAnalysis);
  } catch (error) {
    console.error('Market analysis error:', error);
    return res.status(500).json({ error: error.message || 'Unable to analyze market prices.' });
  }
});

export default router;
