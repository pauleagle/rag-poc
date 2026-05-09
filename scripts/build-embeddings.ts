import fs from "fs";
import path from "path";
import { RagChunk, RagConfig, ChunkEmbedding } from "../src/types/ragTypes";
import { embedWithOllama } from "../src/embedding/ollamaEmbeddingClient";

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function buildEmbeddingText(chunk: RagChunk): string {
  return [
    `source_id: ${chunk.sourceId}`,
    `file: ${chunk.relativePath}`,
    "content:",
    chunk.content
  ].join("\n");
}

async function main(): Promise<void> {
  console.time("[total] build embeddings");

  const ragConfig = readJson<RagConfig>(
    path.resolve(process.cwd(), "config/rag-config.json")
  );

  const chunks = readJson<RagChunk[]>(
    path.resolve(process.cwd(), "data/chunks/chunks.json")
  );

  console.log("[embedding]");
  console.log(`model=${ragConfig.embedding.model}`);
  console.log(`chunks=${chunks.length}`);

  const results: ChunkEmbedding[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    console.log(`[embedding] ${i + 1}/${chunks.length} ${chunk.relativePath}`);

    const embedding = await embedWithOllama({
      baseUrl: ragConfig.embedding.baseUrl,
      model: ragConfig.embedding.model,
      text: buildEmbeddingText(chunk)
    });

    results.push({
      chunkId: chunk.chunkId,
      sourceId: chunk.sourceId,
      filePath: chunk.filePath,
      relativePath: chunk.relativePath,
      embedding
    });
  }

  const outputPath = path.resolve(
    process.cwd(),
    "data/embeddings/embeddings.json"
  );

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), "utf-8");

  console.log(`[embedding] saved: ${outputPath}`);
  console.timeEnd("[total] build embeddings");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
