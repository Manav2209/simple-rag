import fs from "fs/promises";
import { GeminiClient } from "./gemini";
import { SYSTEM_PROMPT, USER_PROMPT } from "./prompt";
import { getOrCreateCollection } from "./chroma";

interface Transaction {
    [key: string]: any;
}
export async function processBatch(
    geminiClient: GeminiClient,
    batch: Transaction[],
    batchNumber: number
  ) {
    console.log("=".repeat(80));
    console.log(`PROCESSING BATCH ${batchNumber} - ${batch.length} TRANSACTIONS`);
    console.log("=".repeat(80) + "\n");
  
    const prompt = USER_PROMPT.replace("{context}", "").replace(
      "{transactions}",
      JSON.stringify(batch, null, 2)
    );
  
    try {
      const result = await geminiClient.generateContent(prompt, SYSTEM_PROMPT);
  
      const cleaned = result
        .replace(/```json\s*/g, "")
        .replace(/```\s*/g, "")
        .replace(/^`+|`+$/g, "")
        .trim();
  
      const classified = JSON.parse(cleaned);

      console.log(`Parsed ${classified.length} classified transactions.`);
  
      const outputFilename = `./output/batch_${batchNumber}_classified.json`;
      await fs.writeFile(outputFilename, JSON.stringify(classified, null, 2));
      console.log(` Saved batch ${batchNumber} to ${outputFilename}`);
  
      // const collection = await getOrCreateCollection();
  
      // await collection.add({
      //   //@ts-ignore
      //   ids: classified.map((_, idx) => `batch${batchNumber}_txn${idx}`),
      //   documents: classified.map(
      //     (txn: Transaction) =>
      //       `Transaction: ${txn.description || txn.narration || "Unknown"}, Amount: ${
      //         txn.amount
      //       }, Category: ${txn.category}, Date: ${txn.date || "Unknown"}`
      //   ),
      //   metadatas: classified,
      // });
  
      console.log(` Stored ${classified.length} transactions in Chroma DB`);
    } catch (error: any) {
      console.error(`Error in batch ${batchNumber}:`, error.message);
      await fs.mkdir("./output/failed", { recursive: true });
      const failFile = `./output/failed/batch_${batchNumber}_failed.json`;
      await fs.writeFile(
        failFile,
        JSON.stringify({ error: error.message, batch }, null, 2)
      );
    }
  }
  
  export async function processAllTransactions() {

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY not set");
  
    const geminiClient = new GeminiClient(apiKey);
  
    console.log("Loading transactions...\n");
    const raw = await fs.readFile("./data/fi_data.json", "utf-8");
    const data = JSON.parse(raw);
    const allTransactions: Transaction[] = [];
  
    if (Array.isArray(data.data)) {
      for (const account of data.data) {
        if (account.Transactions?.Transaction) {
          allTransactions.push(...account.Transactions.Transaction);
        }
      }
    }
  
    console.log(`Loaded ${allTransactions.length} transactions\n`);
  
    await fs.mkdir("./output", { recursive: true });
  
    const batchSize = 30;
    const totalBatches = Math.ceil(allTransactions.length / batchSize);
  
    for (let i = 0; i < totalBatches; i++) {
      const start = i * batchSize;
      const end = start + batchSize;
      const batch = allTransactions.slice(start, end);
      await processBatch(geminiClient, batch, i + 1);

    }
  
    console.log("All batches processed successfully!");
  }

  processAllTransactions().catch((err) => {

    console.error("Fatal error processing transactions:", err);
  });