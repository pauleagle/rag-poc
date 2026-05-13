import fs from "fs";
import path from "path";
import { RagChunk, RagConfig } from "../src/types/ragTypes";
import { retrieveTopK } from "../src/retrieval/retrieveTopK";
import { answerWithContext } from "../src/rag/answerWithContext";

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

async function main(): Promise<void> {
  console.time("[total] query pipeline");

  try {
    const query = process.argv.slice(2).join(" ");

    if (!query) {
      console.error("Usage: npm run query -- \"你的問題\"");
      process.exit(1);
    }

    const ragConfig = readJson<RagConfig>(
      path.resolve(process.cwd(), "config/rag-config.json")
    );

    const chunks = readJson<RagChunk[]>(
      path.resolve(process.cwd(), ragConfig.paths.chunksFile)
    );

    console.log("\n[config]");
    console.log(`topK=${ragConfig.retrieval.topK}`);
    console.log(`mode=${ragConfig.retrieval.mode}`);

    console.time("[retrieval] retrieveTopK");

    const retrieved = await retrieveTopK(
      query,
      chunks,
      ragConfig.retrieval.topK,
      ragConfig.retrieval.mode,
      ragConfig
    );

    console.timeEnd("[retrieval] retrieveTopK");

    console.log("\n[retrieved chunks]");
    for (const chunk of retrieved) {
      console.log(`- ${chunk.sourceId} / ${chunk.relativePath} / score=${chunk.score}`);
    }

    if (retrieved.length === 0) {
      console.log("\n找不到相關內容。");
      return;
    }

    console.log("\n[llm]");
    console.log(`Calling model: ${ragConfig.llm.model}`);
    console.log(`Retrieved chunks: ${retrieved.length}`);
    console.log(
      `Context chars: ${retrieved.reduce((sum, c) => sum + c.content.length, 0)}`
    );

    console.time("[llm] answerWithContext");

    const answer = await answerWithContext(query, retrieved, ragConfig);

    console.timeEnd("[llm] answerWithContext");

    console.log("\n[answer]");
    console.log(answer);
  } finally {
    console.timeEnd("[total] query pipeline");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
