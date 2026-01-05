
import { GoogleGenAI, Type } from "@google/genai";
import { ScenarioResult } from "../types";

export class GeminiService {
  // Client instance is created within methods to ensure the latest process.env.API_KEY is utilized.

  async analyzeScenario(
    commodityShock: number,
    fxShock: number,
    ratesShift: number
  ): Promise<ScenarioResult> {
    // Always initialize the client right before usage to handle potentially updated keys.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      Act as a senior quantitative analyst specializing in agribusiness.
      Analyze the estimated impact on a diversified Brazil-focused Agribusiness Equity Portfolio given these shocks:
      1. Commodity Prices (Soy/Corn/Sugar): ${commodityShock}% 
      2. FX (USD/BRL): ${fxShock}% 
      3. Interest Rates (Selic/DI): ${ratesShift} bps

      Explain the transmission mechanisms (e.g., higher commodity prices benefit producers but might increase costs for protein, USD strength helps exporters but increases debt service in foreign currency).
      
      Return the analysis in JSON format.
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              totalImpact: { type: Type.NUMBER, description: 'Percentage total estimated impact on the portfolio' },
              breakdown: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    factor: { type: Type.STRING },
                    change: { type: Type.NUMBER },
                    estimatedImpact: { type: Type.NUMBER }
                  },
                  required: ['factor', 'change', 'estimatedImpact']
                }
              },
              confidence: { type: Type.NUMBER, description: 'Confidence level from 0 to 1' },
              reasoning: { type: Type.STRING, description: 'Brief analytical summary' }
            },
            required: ['totalImpact', 'breakdown', 'confidence', 'reasoning']
          }
        }
      });

      // Extract text output as a property, not a method call.
      const text = response.text;
      if (!text) throw new Error("Empty response from Gemini API");

      return JSON.parse(text) as ScenarioResult;
    } catch (error) {
      console.error("Gemini Scenario Analysis Error:", error);
      // Fallback calculation logic if API fails or no key
      return {
        totalImpact: (commodityShock * 0.6) + (fxShock * 0.3) - (ratesShift / 100 * 0.5),
        breakdown: [
          { factor: "Commodities", change: commodityShock, estimatedImpact: commodityShock * 0.6 },
          { factor: "FX", change: fxShock, estimatedImpact: fxShock * 0.3 },
          { factor: "Rates", change: ratesShift, estimatedImpact: -(ratesShift / 100 * 0.5) }
        ],
        confidence: 0.5,
        reasoning: "Analysis generated using local linear factor model fallback. Major drivers include commodity tailwinds and FX sensitivity of the exporting base."
      };
    }
  }

  async getMarketOutlook(assets: string[]): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `Provide a concise, professional 3-sentence summary outlook for the Brazilian agribusiness sector considering current global macro trends (China demand, US interest rates, climate patterns). Focus on: ${assets.join(', ')}.`;
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });
      // Extract text output as a property.
      return response.text || "Market sentiment remains cautiously optimistic for agri-exporters.";
    } catch (e) {
      return "Unable to fetch live insights. Agribusiness remains a core defensive play for diversified portfolios.";
    }
  }
}
