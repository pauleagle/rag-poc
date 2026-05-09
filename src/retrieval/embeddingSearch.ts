import fs from "fs";
import path from "path";
import {
  ChunkEmbedding,
  RagChunk,
  RagConfig,
  RetrievedChunk
} from "../types/ragTypes";
import { embedWithOllama } from "../embedding/ollamaEmbeddingClient";

const IMPORTANT_TERMS = new Set([
  "rag",
  "agentic",
  "crewai",
  "groundx",
  "deepseek",
  "mcp",
  "ollama"
]);

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(`Embedding dimension mismatch: ${a.length} vs ${b.length}`);
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) return 0;

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/-/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getImportantQueryTerms(query: string): string[] {
  return normalize(query)
    .split(/\s+/)
    .filter((term) => IMPORTANT_TERMS.has(term));
}

function keywordPathBoost(queryTerms: string[], chunk: RagChunk): number {
  const content = normalize(chunk.content);
  const relativePath = normalize(chunk.relativePath);
  const rawRelativePath = chunk.relativePath.toLowerCase();

  let boost = 0;

  for (const term of queryTerms) {
    if (relativePath.includes(term)) {
      boost += 0.35;
    }

    if (content.includes(term)) {
      boost += 0.12;
    }
  }

  if (relativePath.endsWith("readme.md")) {
    boost += 0.08;
  }

  if (
    rawRelativePath.includes("\\data\\") ||
    rawRelativePath.includes("/data/") ||
    rawRelativePath.includes("sample") ||
    rawRelativePath.endsWith(".json")
  ) {
    boost -= 0.4;
  }

  return boost;
}

export async function embeddingSearch(
  query: string,
  chunks: RagChunk[],
  topK: number,
  ragConfig: RagConfig
): Promise<RetrievedChunk[]> {
  const embeddingsPath = path.resolve(
    process.cwd(),
    "data/embeddings/embeddings.json"
  );

  if (!fs.existsSync(embeddingsPath)) {
    throw new Error(
      "Embedding index not found. Please run: npm run build:embeddings"
    );
  }

  const chunkEmbeddings = readJson<ChunkEmbedding[]>(embeddingsPath);
  const queryTerms = getImportantQueryTerms(query);

  const queryEmbedding = await embedWithOllama({
    baseUrl: ragConfig.embedding.baseUrl,
    model: ragConfig.embedding.model,
    text: query
  });

  const chunkById = new Map<string, RagChunk>();
  for (const chunk of chunks) {
    chunkById.set(chunk.chunkId, chunk);
  }

  const scored: RetrievedChunk[] = [];

  for (const item of chunkEmbeddings) {
    const chunk = chunkById.get(item.chunkId);
    if (!chunk) continue;

    const semanticScore = cosineSimilarity(queryEmbedding, item.embedding);
    const score = semanticScore + keywordPathBoost(queryTerms, chunk);

    scored.push({
      ...chunk,
      score
    });
  }

  const ranked = scored.sort((a, b) => b.score - a.score);

  const deduped: RetrievedChunk[] = [];
  const seenFiles = new Set<string>();

  for (const item of ranked) {
    if (seenFiles.has(item.relativePath)) continue;

    deduped.push(item);
    seenFiles.add(item.relativePath);

    if (deduped.length >= topK) break;
  }

  return deduped;
}
