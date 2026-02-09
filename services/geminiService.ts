
import { GoogleGenAI } from "@google/genai";
import { Sale, Product } from "../types";

export const getBusinessInsights = async (sales: Sale[], inventory: Product[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const salesSummary = sales.map(s => ({
    total: s.total,
    items: s.items.map(i => i.name),
    date: s.date
  }));

  const inventorySummary = inventory.map(p => ({
    name: p.name,
    stock: p.stock
  }));

  const prompt = `
    Como consultor experto en negocios, analiza estos datos y dame 3 consejos clave:
    Ventas recientes: ${JSON.stringify(salesSummary.slice(-10))}
    Inventario crítico: ${JSON.stringify(inventorySummary.filter(i => i.stock < 5))}
    
    Responde en formato JSON: { "tips": ["consejo 1", "consejo 2", "consejo 3"] }
    Enfócate en maximizar ganancias y gestionar stock.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    
    return JSON.parse(response.text || '{"tips": []}');
  } catch (error) {
    console.error("Error fetching insights:", error);
    return { tips: ["Vende más productos personalizados", "Revisa tu stock", "Mejora tu servicio al cliente"] };
  }
};
