import { VertexAI } from '@google-cloud/vertexai';
import { execSync } from 'child_process';
import { OAuth2Client } from 'google-auth-library';

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || process.env.PROJECT_ID;
const LOCATION = 'us-central1';

// Helper to get token in Cloud Shell where standard ADC might be flaky
const getAccessToken = () => {
  try {
    return execSync('gcloud auth print-access-token').toString().trim();
  } catch (e) {
    console.error('Failed to get gcloud token:', e);
    return undefined;
  }
};

// Initialize Vertex AI with explicit auth client
const accessToken = getAccessToken();
const authClient = new OAuth2Client();
authClient.setCredentials({ access_token: accessToken });

const vertexAI = new VertexAI({ 
    project: PROJECT_ID, 
    location: LOCATION,
    googleAuthOptions: {
        authClient: authClient
    } as any
});

// Instantiate the model
const model = vertexAI.getGenerativeModel({
  model: 'gemini-2.5-flash', 
});

export const summarizeContent = async (text: string) => {
  if (!text) return { summary: '', tags: [] };

  const prompt = `
    You are a helpful assistant that summarizes web content.
    Analyze the following text and provide:
    1. A concise summary (max 3 sentences).
    2. A list of 3-5 relevant tags (keywords).

    Return the response in JSON format strictly like this:
    {
      "summary": "The summary text...",
      "tags": ["tag1", "tag2", "tag3"]
    }

    Text to analyze:
    ${text}
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const candidates = response.candidates;
    
    if (!candidates || candidates.length === 0) {
        throw new Error("No response from AI");
    }

    const textResponse = candidates[0].content.parts[0].text;
    
    // Clean up markdown code blocks if present
    const cleanJson = textResponse?.replace(/```json/g, '').replace(/```/g, '').trim();

    if (!cleanJson) return { summary: 'Could not generate summary.', tags: [] };

    const parsed = JSON.parse(cleanJson);
    return {
      summary: parsed.summary || 'No summary available.',
      tags: parsed.tags || [],
    };

  } catch (error) {
    console.error('Vertex AI Error:', error);
    // Fallback
    return { summary: 'AI summarization failed.', tags: ['error'] };
  }
};

export const generateIngredients = async (mealIdea: string) => {
  if (!mealIdea) throw new Error("No meal idea provided");

  const prompt = `
    You are a professional chef. Create a shopping list for the following meal idea: "${mealIdea}".
    
    Return the response in strictly valid JSON format with the following schema:
    {
      "meal_title": "The Name of the Meal",
      "ingredients": [
        {
          "item": "Ingredient Name",
          "category": "one of: meat, vegetable, dairy, bakery, pantry",
          "quantity": "Amount needed (e.g., 200g, 1 cup, to taste)"
        }
      ]
    }
    
    Ensure categories are strictly one of: "meat", "vegetable", "dairy", "bakery", "pantry". If unsure, use "pantry".
    Do not include any text outside the JSON object.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const candidates = response.candidates;
    
    if (!candidates || candidates.length === 0) {
        throw new Error("No response from AI");
    }

    const textResponse = candidates[0].content.parts[0].text;
    
    // Clean up markdown code blocks if present
    const cleanJson = textResponse?.replace(/```json/g, '').replace(/```/g, '').trim();

    if (!cleanJson) throw new Error("Empty response from AI");

    const parsed = JSON.parse(cleanJson);
    return parsed;

  } catch (error) {
    console.error('Vertex AI Error (Ingredients):', error);
    throw error;
  }
};

