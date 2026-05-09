import { RagChunk, RetrievedChunk } from "../types/ragTypes";

const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "to",
  "of",
  "in",
  "on",
  "for",
  "with",
  "what",
  "each",
  "does",
  "do",
  "is",
  "are",
  "list",
  "summarize",
  "summary",
  "related",
  "project",
  "projects",
  "please",
  "請",
  "列出",
  "說明",
  "整理",
  "有哪些",
  "有關",
  "相關"
]);

const IMPORTANT_TERMS = new Set([
  "rag",
  "agentic",
  "crewai",
  "groundx",
  "deepseek",
  "deep-seek",
  "mcp",
  "ollama"
]);

export function keywordSearch(
  query: string,
  chunks: RagChunk[],
  topK: number
): RetrievedChunk[] {
  const queryTerms = normalize(query)
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean)
    .filter((term) => !STOP_WORDS.has(term));

  const scored = chunks.map((chunk) => {
    const content = normalize(chunk.content);
    const relativePath = normalize(chunk.relativePath);

    let score = 0;

    for (const term of queryTerms) {
      const weight = IMPORTANT_TERMS.has(term) ? 5 : 1;

      if (content.includes(term)) {
        score += weight;
      }

      // 檔名 / 路徑命中通常比內文偶然命中更重要
      if (relativePath.includes(term)) {
        score += weight + 2;
      }
    }

    // 問專案時，README 比 data/json 更像專案入口
    if (relativePath.endsWith("readme.md")) {
      score += 1;
    }

    // sample data 降權
    if (
      relativePath.includes("\\data\\") ||
      relativePath.includes("/data/") ||
      relativePath.endsWith(".json")
    ) {
      score -= 3;
    }

    return {
      ...chunk,
      score
    };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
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