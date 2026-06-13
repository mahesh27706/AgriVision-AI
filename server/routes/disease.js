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

function buildDiseasePrompt() {
  return `You are an expert agricultural pathologist and plant disease specialist. Analyze the provided crop/plant image and provide:

1. **Plant Health Status**: Is the plant healthy or diseased?
2. **Condition Assessment**: Current condition on a scale (Excellent/Good/Fair/Poor/Critical)
3. **Identified Issues**: List any diseases, pest damage, nutrient deficiencies, or other problems visible
4. **Disease Name**: If diseased, what is the specific disease?
5. **Severity Level**: Mild, Moderate, Severe
6. **Root Cause**: What likely caused this condition?
7. **Chemical Remedies**: Specific artificial/chemical treatment solutions (e.g. chemical fungicides, insecticides, dosages)
8. **Natural Remedies**: Specific organic/natural/biological remedies (e.g. neem oil, organic sprays, crop pruning)
9. **Prevention Tips**: How to prevent this in the future
10. **Timeline**: Expected recovery time if treated
11. **Urgency**: How urgent is action needed?

Return ONLY this JSON format. NO markdown, NO code fences, NO extra text:
{
  "healthStatus": "Healthy|Diseased|Concerning",
  "conditionAssessment": "Excellent|Good|Fair|Poor|Critical",
  "identifiedIssues": ["Issue 1", "Issue 2"],
  "diseaseName": "Disease name or 'No disease detected'",
  "severityLevel": "Mild|Moderate|Severe|N/A",
  "rootCause": "Brief explanation",
  "chemicalRemedies": [
    "Step 1: Chemical recommendation with dosage",
    "Step 2: Chemical recommendation with dosage"
  ],
  "naturalRemedies": [
    "Step 1: Organic/natural action details",
    "Step 2: Organic/natural action details"
  ],
  "preventionTips": [
    "Prevention tip 1",
    "Prevention tip 2"
  ],
  "recoveryTimeline": "Expected recovery period",
  "urgency": "Low|Medium|High|Critical",
  "detailedAnalysis": "2-3 sentence overall assessment"
}`;
}

function extractJSON(text) {
  let cleaned = text.replace(/^```(?:json)?\s*/gm, '').replace(/\s*```$/gm, '');
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }
  return cleaned.trim();
}

async function analyzePlantImage(imageData) {
  const model = createGeminiModel();
  const prompt = buildDiseasePrompt();

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageData
      }
    }
  ]);

  const responseText = result.response.text().trim();
  const cleanedJSON = extractJSON(responseText);

  try {
    return JSON.parse(cleanedJSON);
  } catch (parseError) {
    throw new Error(`Failed to parse disease analysis response: ${parseError.message}`);
  }
}

router.post('/analyze', async (req, res) => {
  try {
    const { imageData } = req.body;

    if (!imageData) {
      return res.status(400).json({ error: 'Please provide an image.' });
    }

    if (!imageData.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Invalid image format. Please upload a valid image.' });
    }

    // Extract base64 from data URL
    const base64Data = imageData.split(',')[1];

    const analysis = await analyzePlantImage(base64Data);

    return res.json(analysis);
  } catch (error) {
    console.error('Disease analysis error:', error);
    return res.status(500).json({ error: error.message || 'Unable to analyze plant image.' });
  }
});

export default router;
