import { RagChunk, RetrievedChunk } from "../types/ragTypes";
import { keywordSearch } from "./keywordSearch";

export function retrieveTopK(
  query: string,
  chunks: RagChunk[],
  topK: number,
  mode: "keyword" | "embedding"
): RetrievedChunk[] {
  if (mode === "keyword") {
    return keywordSearch(query, chunks, topK);
  }

  throw new Error("Embedding retrieval is not implemented in v0.1.");
}