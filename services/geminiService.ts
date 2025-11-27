import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    hasFace: {
      type: Type.BOOLEAN,
      description: "True if the image contains a human face or distinct character face.",
    },
    categories: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Specific ID: subject, facial_features, hair, apparel, pose, composition, environment, lighting, artistic_style, colors, technical" },
          nameTr: { type: Type.STRING, description: "Category name in Turkish" },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                en: { type: Type.STRING, description: "Detailed, adjective-rich description in English" },
                tr: { type: Type.STRING, description: "Concise description in Turkish" },
              },
              required: ["id", "en", "tr"],
            },
          },
        },
        required: ["id", "nameTr", "items"],
      },
    },
  },
  required: ["hasFace", "categories"],
};

export const analyzeImage = async (base64Data: string, mimeType: string): Promise<AnalysisResult> => {
  try {
    const prompt = `
      You are an elite computer vision and art history expert AI.
      Analyze the provided image with EXTREME DEPTH and PRECISION. 
      Do not just look at the surface; analyze the 3D structure, camera techniques, lighting physics, and material textures.

      Break down the image into these specific granular categories:

      1. 'subject': The core subject definition (e.g., "Cyberpunk street samurai", "Marble statue of a Greek god").
      2. 'facial_features': (If face exists) Detailed eyes (shape, color, limbal rings), skin texture (pores, freckles), nose shape, mouth, expression micro-details.
      3. 'hair': Hairstyle, texture (frizzy, wet, silky), exact color code/shade, movement of hair.
      4. 'apparel': Clothing layers, fabric weight, material physics (leather sheen, cotton fuzz), accessories, wear-and-tear.
      5. 'pose': Body language, tension in muscles, hand gestures, head tilt direction, action vectors.
      6. 'composition': Camera angle (Low angle, Dutch tilt, Birds-eye), framing (Extreme close-up, Cowboy shot), Depth of Field (Bokeh quality, f/1.8 aperture), Focal length (85mm, 35mm), Rule of thirds.
      7. 'environment': Spatial context, background details, weather (rain streaks, fog density), time of day, architecture style.
      8. 'lighting': Light sources (Key light, Rim light, Volumetric rays), shadows (Hard, soft), color temperature (Warm, Cool), light direction.
      9. 'artistic_style': Specific art medium (Oil on canvas, 3D Octane Render, Polaroid, Fujifilm), aesthetic era (80s Vaporwave, Baroque), artist influences.
      10. 'colors': Dominant palette, accent colors, saturation levels, color grading (Teal and Orange).
      11. 'technical': Image quality attributes (8k, HDR, raytracing, subsurface scattering, sharp focus, film grain).

      For each item:
      - 'en': Provide a prompt-ready, descriptive English phrase (e.g., "intricate lace pattern with golden thread").
      - 'tr': Provide a clear Turkish UI label (e.g., "Altın işlemeli dantel deseni").

      CRITICAL RULES:
      1. If there is a person/character, set 'hasFace' to TRUE.
      2. Be exhaustive. Extract at least 3-6 distinct tags per category if applicable.
      3. For 'composition', explicitly analyze the camera direction and depth.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        systemInstruction: "You are a specialized AI for generating high-fidelity image generation prompts. Precision is key.",
      },
    });

    if (!response.text) {
      throw new Error("No response from Gemini");
    }

    const result = JSON.parse(response.text) as AnalysisResult;
    return result;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const translateText = async (text: string): Promise<string> => {
    return text;
}