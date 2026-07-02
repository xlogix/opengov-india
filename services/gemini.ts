import { GoogleGenAI, Type, type GroundingChunk } from '@google/genai';
import { TenderNotice } from '../types';

/** Fields we ask Gemini to pull out of a raw portal source. All optional - the model may not find every one. */
export interface ExtractedTenderFields {
  title?: string;
  referenceNumber?: string;
  description?: string;
  category?: string;
  estimatedValue?: number;
  orgName?: string;
  locationState?: string;
  submissionDeadline?: string;
}

// Initializing the Google GenAI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Google Search grounding to find real-time information about a tender reference number.
 * This satisfies the "connecting with real data" request by bridging the gap between
 * mock data and the live web.
 */
export async function discoverRealTenderDetails(query: string): Promise<{ text: string; sources: GroundingChunk[] }> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Search for official details regarding the Indian government tender: "${query}". 
      Focus on CPPP ePublishing or GeM portal listings. 
      Identify the buyer, estimated value, and important deadlines. 
      Return a summary of your findings.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    return {
      text: response.text || 'No information found.',
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [],
    };
  } catch (error) {
    console.error('Search Grounding Error:', error);
    return { text: 'Failed to connect to real-time search data.', sources: [] };
  }
}

export async function summarizeTenderRisk(tender: TenderNotice): Promise<string> {
  try {
    const prompt = `
      You are an investigative procurement expert for Open Governance India. 
      Analyze the following tender data and summarize why it was flagged with risk indicators. 
      
      Tender: ${tender.title}
      Organization: ${tender.org.name}
      Indicators: ${tender.indicators.map((i) => i.title).join(', ')}
      
      Provide a professional, citizen-friendly summary of the potential risks.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || 'No summary available.';
  } catch (error) {
    console.error('Gemini Error:', error);
    return 'Failed to generate AI analysis.';
  }
}

/**
 * Extract structured data from raw HTML or text pasted from CPPP portal.
 */
export async function extractFromPortalSource(rawSource: string): Promise<ExtractedTenderFields> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Extract structured procurement data from this raw source text. Identify the tender reference, title, organization, value, and key dates.
    
    Source: ${rawSource}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          referenceNumber: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING },
          estimatedValue: { type: Type.NUMBER },
          orgName: { type: Type.STRING },
          locationState: { type: Type.STRING },
          submissionDeadline: { type: Type.STRING },
        },
        required: ['title', 'referenceNumber'],
      },
    },
  });

  try {
    return JSON.parse(response.text || '{}') as ExtractedTenderFields;
  } catch {
    return {};
  }
}
