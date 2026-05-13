import fs from "fs";
import path from "path";
import { scanSources } from "../src/ingest/scanSources";
import { loadDocuments } from "../src/ingest/loadDocuments";
import { buildChunks } from "../src/ingest/buildChunks";
import { SourceConfigFile, RagConfig } from "../src/types/ragTypes";

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function main(): void {
  const sourceConfig = readJson<SourceConfigFile>(
    path.resolve(process.cwd(), "config/source-config.json")
  );

  const ragConfig = readJson<RagConfig>(
    path.resolve(process.cwd(), "config/rag-config.json")
  );

  const files = scanSources(sourceConfig);
  console.log(`[ingest] found files: ${files.length}`);

  const documents = loadDocuments(files, sourceConfig);
  console.log(`[ingest] loaded documents: ${documents.length}`);

  const chunks = buildChunks(
    documents,
    ragConfig.chunk.maxChars,
    ragConfig.chunk.overlapChars
  );

  console.log(`[ingest] built chunks: ${chunks.length}`);

  const outputPath = path.resolve(process.cwd(), ragConfig.paths.chunksFile);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(chunks, null, 2), "utf-8");

  console.log(`[ingest] saved: ${outputPath}`);
}

main();
