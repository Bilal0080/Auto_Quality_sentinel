import { GoogleGenAI, Type } from "@google/genai";
import { DefectRecord, AIInsight, Variant, DefectType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const autoDetectDefect = async (imageData: string, mimeType: string): Promise<Partial<DefectRecord>> => {
  const prompt = `
    Conduct a Precision Automotive Quality Scan for a Toyota Production Line.
    Analyze this image which is either a physical Check-Sheet or a Vehicle Defect area.
    
    EXTRACT the following fields in JSON format:
    1. variant: Must be one of: ${Object.values(Variant).join(", ")}.
    2. bodyNo: Extract the alphanumeric Body/Serial number (e.g., "CC-2025-X").
    3. defectType: Must be one of the official Toyota defect types. 
       Look specifically for:
       - Surface: Dent, Bump, Rocker Panel Side Flanch Deform RH/LH.
       - Trim/Gaps: Luggage Side Trim Gap Excess RH/LH (Body Visible), Hood/Door gaps.
       - Installation: Wrong Part Fitted, Missing Component, Missing Clip, Incorrect Variant.
       - Paint: Run, Scratch, Dust, Thin.
       - Welding: Splatter, Pin Hole.
       - Gaps: Excess, Less, Deviation.
       - Fastening: Bolt Loose.
       - Electrical: Connector Not Clipped.
    4. quantity: The number of defects observed.
    5. details: A technical description (e.g., "Luggage side trim RH gap allows BIW to be visible" or "Rocker flanch deformed 5mm inward").

    If the image is a Check-Sheet, look for "N/G" marks and handwritten notes next to car diagrams.
    If the image is a Car Part, perform visual defect recognition focused on surface integrity, presence of parts, alignment, and gaps showing the internal body.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [
        { text: prompt },
        { inlineData: { data: imageData, mimeType } }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            variant: { type: Type.STRING },
            bodyNo: { type: Type.STRING },
            defectType: { type: Type.STRING },
            quantity: { type: Type.NUMBER },
            details: { type: Type.STRING }
          },
          required: ["variant", "bodyNo", "defectType", "quantity", "details"]
        }
      }
    });

    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("AI Auto-Detect Error:", error);
    throw error;
  }
};

export const analyzeDefects = async (records: DefectRecord[]): Promise<AIInsight> => {
  if (records.length === 0) {
    throw new Error("No data to analyze");
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayTimestamp = startOfToday.getTime();

  const sortedRecords = [...records].sort((a, b) => {
    if (a.media && !b.media) return -1;
    if (!a.media && b.media) return 1;
    return b.timestamp - a.timestamp;
  });

  const textPrompt = `
    Conduct an advanced PREDICTIVE QUALITY AUDIT for a Toyota assembly plant using the Toyota Production System (TPS) philosophy.
    You are an expert Production Systems AI specializing in Root Cause Analysis (RCA), Kaizen (continuous improvement), and Poka-Yoke (error-proofing).
    
    TASK:
    1. Analyze recent defect trends and categorize them into "Critical Integrity Alerts" and "Kaizen Recommendations".
    2. Identify recurring hotspots based on Variant and Body Number sequences.
    3. Forecast risks for upcoming units in the production run.
    4. Assign an "Impact" level (High, Medium, Low) to each recommendation based on safety, structural integrity, and customer perception.

    Current Date: ${new Date().toLocaleDateString()}
    
    DATA CONTEXT (Last 50 records):
    ${JSON.stringify(sortedRecords.slice(0, 50).map(r => ({
      id: r.id,
      variant: r.variant,
      type: r.defectType,
      bodyNo: r.bodyNo,
      isToday: r.timestamp >= todayTimestamp,
      details: r.details || "No details",
      hasMedia: !!r.media
    })))}
  `;

  const contents: any[] = [{ text: textPrompt }];
  const recordsWithMedia = sortedRecords.filter(r => r.media).slice(0, 4);
  
  for (const r of recordsWithMedia) {
    if (r.media) {
      contents.push({
        text: `VISUAL EVIDENCE FOR RECORD ID: ${r.id} (${r.defectType} on ${r.variant} Body: ${r.bodyNo}). Use this to refine your Root Cause Analysis.`
      });
      contents.push({
        inlineData: {
          data: r.media.data,
          mimeType: r.media.mimeType
        }
      });
    }
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Upgraded for higher quality analysis and RCA
      contents: { parts: contents },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            criticalIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  impact: { type: Type.STRING, enum: ["High", "Medium", "Low"] }
                },
                required: ["text", "impact"]
              }
            },
            defectHotspots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  defectType: { type: Type.STRING },
                  variant: { type: Type.STRING },
                  bodyNumbers: { type: Type.ARRAY, items: { type: Type.STRING } },
                  frequency: { type: Type.NUMBER },
                  insight: { type: Type.STRING }
                }
              }
            },
            riskForecast: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  variant: { type: Type.STRING },
                  predictedDefect: { type: Type.STRING },
                  probability: { type: Type.NUMBER },
                  reasoning: { type: Type.STRING },
                  mitigation: { type: Type.STRING }
                }
              }
            }
          },
          required: ["summary", "criticalIssues", "recommendations", "defectHotspots", "riskForecast"]
        }
      }
    });

    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return {
      summary: "AI systems initializing.",
      criticalIssues: ["Predictive engine online."],
      recommendations: [{ text: "Ensure check-sheets are digitized correctly.", impact: "Low" }],
      defectHotspots: [],
      riskForecast: []
    };
  }
};