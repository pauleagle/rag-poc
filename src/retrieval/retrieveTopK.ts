import { RagChunk, RagConfig, RetrievedChunk } from "../types/ragTypes";
import { keywordSearch } from "./keywordSearch";
import { embeddingSearch } from "./embeddingSearch";

export async function retrieveTopK(
  query: string,
  chunks: RagChunk[],
  topK: number,
  mode: "keyword" | "embedding",
  ragConfig: RagConfig
): Promise<RetrievedChunk[]> {
  if (mode === "keyword") {
    return keywordSearch(query, chunks, topK);
  }

  if (mode === "embedding") {
    return embeddingSearch(query, chunks, topK, ragConfig);
  }

  throw new Error(`Unsupported retrieval mode: ${mode}`);
}