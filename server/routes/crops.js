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

function buildCropPrompt(farmDetails) {
  return `
You are an expert Indian agricultural advisor. Recommend crops for this exact farm profile:

Location: ${farmDetails.location}
Soil Type: ${farmDetails.soilType}
Season: ${farmDetails.season}
Land Size: ${farmDetails.landSize} acres
Water Availability: ${farmDetails.waterAvailability}

Return 4-5 crops sorted by suitabilityScore descending. Make the recommendations practical for the provided location, soil, season, acreage, and water availability.

Respond ONLY in this exact JSON format. Do not include markdown, comments, code fences, or extra text:
{
  "crops": [
    {
      "name": "Crop Name",
      "emoji": "🌾",
      "suitabilityScore": 92,
      "growthDuration": "90-120 days",
      "waterRequirement": "Moderate",
      "expectedYield": "25-30 quintals/acre",
      "difficulty": "Easy",
      "reason": "2-3 sentence explanation of why this crop suits the given inputs"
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

async function requestCropJson(prompt) {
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
      retryError.message = `Gemini returned invalid crop JSON after retry: ${retryError.message}`;
      throw retryError;
    }
  }
}

function validateFarmDetails(details) {
  const requiredFields = ['location', 'soilType', 'season', 'landSize', 'waterAvailability'];
  return requiredFields.every((field) => details?.[field] !== undefined && details[field] !== '');
}

function buildSeedsPrompt({ cropName, location }) {
  return `
You are an expert agricultural seed scientist. Recommend the best seed varieties for growing:
Crop: ${cropName}
Location: ${location}

Provide 3 seed varieties. For each variety, include suitability pros/cons based on this location. Also, recommend 2 realistic marketplaces where farmers can purchase these seeds online or offline in India, including realistic price and review ratings (out of 5 stars).

Respond ONLY in this exact JSON format. Do not include markdown, comments, code fences, or extra text:
{
  "seeds": [
    {
      "name": "Seed Variety Name (e.g. Pioneer 30T60)",
      "description": "Brief description of the variety",
      "pros": ["Pro 1", "Pro 2"],
      "cons": ["Con 1", "Con 2"],
      "marketplaces": [
        {
          "name": "Marketplace Name (e.g. AgroStar, IFFCO Bazar, Local Krishi Kendra)",
          "price": "₹1,200 per kg",
          "rating": 4.5,
          "reviewsCount": 128
        }
      ]
    }
  ]
}
`.trim();
}

function buildGuidancePrompt({ cropName, seedName, location, season }) {
  return `
You are an agricultural advisor. Design a step-by-step weekly growth and care guidance schedule for:
Crop: ${cropName}
Seed Variety: ${seedName}
Location: ${location}
Season: ${season}

Provide a weekly list of steps from sowing to harvest (typically 12-16 weeks, grouped into 5-6 major stages).
For each stage, provide distinct step guidance for three separate farming methods:
1. "chemical": traditional method using chemical fertilizers/pesticides.
2. "organic": 100% natural organic farming method.
3. "optimal": a balanced/integrated pest and nutrient management (IPM/INM) method combining both.

Respond ONLY in this exact JSON format. Do not include markdown, comments, code fences, or extra text:
{
  "totalWeeks": 16,
  "stages": [
    {
      "weekRange": "Weeks 1-2",
      "stageName": "Sowing & Germination",
      "chemical": {
        "steps": ["Step 1 for chemical path", "Step 2 for chemical path"]
      },
      "organic": {
        "steps": ["Step 1 for organic path", "Step 2 for organic path"]
      },
      "optimal": {
        "steps": ["Step 1 for optimal path", "Step 2 for optimal path"]
      }
    }
  ]
}
`.trim();
}

function buildFlashcardsPrompt(cropName) {
  return `
You are an agricultural educator. Generate 4 educational interactive flashcards for a beginner farmer to learn about growing:
Crop: ${cropName}

Each card must contain a concise, practical, and highly engaging title on the front and detailed actionable instructions/tips on the back.
Topics to cover:
Card 1: Soil & Climate Requirements
Card 2: Sowing & Spacing Guidelines
Card 3: Water & Fertilizer Management
Card 4: Pest & Disease Control or Harvesting signs

Respond ONLY in this exact JSON format. Do not include markdown, comments, code fences, or extra text:
{
  "flashcards": [
    {
      "front": "Card Title (e.g., Soil & Climate)",
      "back": "Detailed beginner-friendly instructions and tips"
    }
  ]
}
`.trim();
}

router.post('/recommend', async (req, res) => {
  try {
    if (!validateFarmDetails(req.body)) {
      return res.status(400).json({ error: 'Please provide location, soil type, season, land size, and water availability.' });
    }

    const prompt = buildCropPrompt(req.body);
    const recommendation = await requestCropJson(prompt);

    if (!Array.isArray(recommendation.crops)) {
      return res.status(500).json({ error: 'Gemini response did not include a crops array.' });
    }

    recommendation.crops.sort((a, b) => Number(b.suitabilityScore || 0) - Number(a.suitabilityScore || 0));

    return res.json({
      crops: recommendation.crops.slice(0, 5)
    });
  } catch (error) {
    console.error('Crop recommendation error:', error);
    return res.status(500).json({ error: error.message || 'Unable to generate crop recommendations.' });
  }
});

router.post('/seeds', async (req, res) => {
  try {
    const { cropName, location } = req.body;
    if (!cropName || !location) {
      return res.status(400).json({ error: 'Please provide cropName and location.' });
    }

    const prompt = buildSeedsPrompt({ cropName, location });
    const seedsData = await requestCropJson(prompt);

    if (!Array.isArray(seedsData.seeds)) {
      return res.status(500).json({ error: 'Gemini response did not include a seeds array.' });
    }

    return res.json({ seeds: seedsData.seeds });
  } catch (error) {
    console.error('Seed recommendation error:', error);
    return res.status(500).json({ error: error.message || 'Unable to recommend seeds.' });
  }
});

router.post('/guidance', async (req, res) => {
  try {
    const { cropName, seedName, location, season } = req.body;
    if (!cropName || !seedName || !location || !season) {
      return res.status(400).json({ error: 'Please provide cropName, seedName, location, and season.' });
    }

    const prompt = buildGuidancePrompt({ cropName, seedName, location, season });
    const guidanceData = await requestCropJson(prompt);

    if (!Array.isArray(guidanceData.stages)) {
      return res.status(500).json({ error: 'Gemini response did not include stages guidance.' });
    }

    return res.json(guidanceData);
  } catch (error) {
    console.error('Growth guidance error:', error);
    return res.status(500).json({ error: error.message || 'Unable to generate growth timeline.' });
  }
});

router.post('/flashcards', async (req, res) => {
  try {
    const { cropName } = req.body;
    if (!cropName) {
      return res.status(400).json({ error: 'Please provide cropName.' });
    }

    const prompt = buildFlashcardsPrompt(cropName);
    const flashcardData = await requestCropJson(prompt);

    if (!Array.isArray(flashcardData.flashcards)) {
      return res.status(500).json({ error: 'Gemini response did not include a flashcards array.' });
    }

    return res.json({ flashcards: flashcardData.flashcards });
  } catch (error) {
    console.error('Flashcard generation error:', error);
    return res.status(500).json({ error: error.message || 'Unable to generate educational flashcards.' });
  }
});

export default router;
