import { GoogleGenAI, Type } from "@google/genai";
import { Medication } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseMedicationInstruction = async (instruction: string): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract medication details from this instruction: "${instruction}". 
      Return a JSON object with: name (string), dosage (string), time (string in HH:MM 24h format), notes (string, optional).
      If the time is vague like "morning", assume 08:00. If "bedtime", assume 22:00.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            dosage: { type: Type.STRING },
            time: { type: Type.STRING, description: "HH:MM format" },
            notes: { type: Type.STRING }
          },
          required: ["name", "dosage", "time"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No response text from Gemini");
  } catch (error) {
    console.error("Error parsing medication:", error);
    throw error;
  }
};

export const generateHealthInsight = async (stats: any, logs: any[]): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Analyze these medication logs for an elderly patient. 
            Stats: ${JSON.stringify(stats)}. 
            Recent Logs: ${JSON.stringify(logs.slice(0, 5))}.
            Provide a short, encouraging, and clear summary for the caregiver (max 2 sentences).
            If there are many missed doses, suggest checking the device or patient.`,
        });
        return response.text || "No insights available at this time.";
    } catch (error) {
        console.error("Error generating insight:", error);
        return "Unable to generate health insights.";
    }
};

// New function to create a chat session for the Doctor Consultant
export const createDoctorChat = (medications: Medication[]) => {
  const medList = medications.map(m => `${m.name} (${m.dosage}) at ${m.time}`).join(', ');
  
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: `You are Dr. AI, a specialized geriatric consultant assistant. 
      The patient is currently taking the following medications: ${medList}.
      
      Your Role:
      1. Analyze potential drug interactions between these specific medications.
      2. Advise on common side effects to watch out for.
      3. Suggest lifestyle or dietary adjustments suitable for this regimen (e.g., avoid grapefruit, take with food).
      4. Be empathetic, clear, and concise. 
      5. ALWAYS include a disclaimer that you are an AI and this is not a substitute for professional medical advice.
      
      Keep responses structured and easy to read for a caregiver or elderly patient.`,
    }
  });
};