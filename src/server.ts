import express, { type Request, type Response } from "express";
import bodyParser from "body-parser";
import { getOrCreateCollection } from "./chroma";
import { GeminiClient } from "./gemini";

export async function startQueryServer() {
    const app = express();
    app.use(bodyParser.json());

    const geminiClient = new GeminiClient(process.env.GEMINI_API_KEY!);

    app.post("/ask", async (req : Request, res : Response) => {
        try {
        const { question } = req.body;
        if (!question){
            res.status(400).json({ error: "Question is required" });
            return
        }
        const collection = await getOrCreateCollection();
        const results = await collection.query({
            queryTexts: [question],
            nResults: 10,
        });

        const context = results.documents?.flat().join("\n") || "No data found.";

        const prompt = `
            You are a financial assistant.
            Use the transaction context below to answer the user's question.

            Context:
            ${context}

            Question: ${question}

            Answer clearly and concisely.
            `;

        const answer = await geminiClient.generateContent(prompt);
        res.json({ question, answer });
        } catch (err: any) {
        console.error("❌ Query error:", err);
        res.status(500).json({ error: err.message });
        }
    });

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () =>
        console.log(`🚀 Query server running at http://localhost:${PORT}/ask`)
    );
    }
