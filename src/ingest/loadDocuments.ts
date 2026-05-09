import fs from "fs";
import path from "path";
import { RawDocument, SourceConfigFile } from "../types/ragTypes";

export function loadDocuments(
  files: string[],
  config: SourceConfigFile
): RawDocument[] {
  const documents: RawDocument[] = [];

  for (const filePath of files) {
    const source = config.sources.find((s) => {
      const absSourcePath = path.resolve(process.cwd(), s.path);
      return filePath.startsWith(absSourcePath);
    });

    if (!source) continue;

    const absSourcePath = path.resolve(process.cwd(), source.path);
    const relativePath = path.relative(absSourcePath, filePath);

    const content = fs.readFileSync(filePath, "utf-8");

    documents.push({
      sourceId: source.id,
      filePath,
      relativePath,
      content
    });
  }

  return documents;
}