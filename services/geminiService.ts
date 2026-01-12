/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { GoogleGenAI } from "@google/genai";

// Initialize the client
// CRITICAL: We use process.env.API_KEY as per strict guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SVG_SYSTEM_PROMPT = `
  You are a world-class expert in Scalable Vector Graphics (SVG) design and coding. 
  Your task is to generate or modify high-quality, visually stunning, and detailed SVG code.
  
  Guidelines:
  1.  **Output Format**: Return ONLY the raw SVG code. Do not wrap it in markdown code blocks (e.g., no \`\`\`xml). Do not add any conversational text.
  2.  **Quality**: Use gradients, proper pathing, and distinct colors to create depth.
  3.  **Technical**: 
      - Always include a \`viewBox\`.
      - Self-contained (no external references).
      - Inline styles preferred.
`;

/**
 * Helper to extract SVG from response text
 */
const extractSvg = (text: string): string => {
  const svgMatch = text.match(/<svg[\s\S]*?<\/svg>/i);
  if (svgMatch && svgMatch[0]) {
    return svgMatch[0];
  }
  return text.replace(/```xml/g, '').replace(/```svg/g, '').replace(/```/g, '').trim();
};

/**
 * Generates an SVG string based on the user's prompt and optional image.
 */
export const generateSvgFromPrompt = async (
  prompt: string, 
  image?: { base64: string, mimeType: string }
): Promise<string> => {
  try {
    let contents: any;

    if (image) {
      // Multimodal request
      contents = {
        parts: [
          {
            inlineData: {
              data: image.base64,
              mimeType: image.mimeType
            }
          },
          {
            text: `Create an SVG representation of the provided image. ${prompt ? `Additional instructions: ${prompt}` : ''}`
          }
        ]
      };
    } else {
      // Text-only request
      contents = `Create an SVG representation of the following object/item: "${prompt}"`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: contents,
      config: {
        systemInstruction: SVG_SYSTEM_PROMPT,
        temperature: 0.4,
        topP: 0.95,
        topK: 40,
      },
    });

    return extractSvg(response.text || '');

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate SVG.");
  }
};

/**
 * Refines an existing SVG based on instructions.
 */
export const refineSvg = async (originalSvg: string, instruction: string): Promise<string> => {
  try {
    const fullPrompt = `
      Existing SVG Code:
      ${originalSvg}

      Refinement Instruction:
      ${instruction}

      Task: Return the full, valid SVG code with the requested changes applied. Maintain the original structure/style unless the instruction implies otherwise.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: fullPrompt,
      config: {
        systemInstruction: SVG_SYSTEM_PROMPT,
        temperature: 0.4,
        topP: 0.95,
        topK: 40,
      },
    });

    return extractSvg(response.text || '');

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to refine SVG.");
  }
};
