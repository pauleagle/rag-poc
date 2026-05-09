import { RetrievedChunk, RagConfig } from "../types/ragTypes";
import { buildPrompt } from "../rag/buildPrompt";
import { generateWithOllama } from "../llm/ollamaClient";

export async function answerWithContext(
  query: string,
  chunks: RetrievedChunk[],
  ragConfig: RagConfig
): Promise<string> {
  const prompt = buildPrompt(query, chunks);

  return generateWithOllama({
    baseUrl: ragConfig.llm.baseUrl,
    model: ragConfig.llm.model,
    prompt
  });
}
