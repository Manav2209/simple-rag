import { ChromaClient } from "chromadb";
import type { Collection } from "chromadb";

const COLLECTION_NAME = "transactions";
const chroma = new ChromaClient();

export async function getOrCreateCollection(): Promise<Collection> {
  try {
    return await chroma.getCollection({ name: COLLECTION_NAME });
  } catch {
    return await chroma.createCollection({ name: COLLECTION_NAME });
  }
}

export { chroma, COLLECTION_NAME };
