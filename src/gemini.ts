import { GoogleGenerativeAI } from "@google/generative-ai";
import { HarmBlockThreshold, HarmCategory } from "@google/generative-ai";
import type { AnyObj } from "./types";

export class GeminiClient {
  private model: any;
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string, modelName: string = "gemini-2.0-flash") {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: modelName });
  }

  async generateContent(
    prompt: string,
    systemPrompt?: string
  ): Promise<string> {
    const safetySettings = [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
      },
      // Add other safety settings as needed
    ];

    const requestConfig: any = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      safetySettings,
    };

    // Add system prompt if provided
    if (systemPrompt) {
      requestConfig.systemInstruction = systemPrompt;
    }

    const result = await this.model.generateContent(requestConfig);

    return result.response.text();
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    const model = this.genAI.getGenerativeModel({ model: "embedding-001" });
    const embeddings: number[][] = [];
    for (const text of texts) {
      //@ts-ignore
      const result = await model.embedContent({
        content: { parts: [{ text }] },
      });
      embeddings.push(result.embedding.values);
    }
    return embeddings;
  }
}
