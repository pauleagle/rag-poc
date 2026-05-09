import { RagChunk, RawDocument } from "../types/ragTypes";

export function buildChunks(
  documents: RawDocument[],
  maxChars: number,
  overlapChars: number
): RagChunk[] {
  const chunks: RagChunk[] = [];

  for (const doc of documents) {
    let start = 0;
    let index = 0;

    while (start < doc.content.length) {
      const end = Math.min(start + maxChars, doc.content.length);
      const content = doc.content.slice(start, end).trim();

      if (content.length > 0) {
        chunks.push({
          chunkId: `${doc.sourceId}:${doc.relativePath}:${index}`,
          sourceId: doc.sourceId,
          filePath: doc.filePath,
          relativePath: doc.relativePath,
          content,
          metadata: {
            charLength: content.length
          }
        });
      }

      if (end >= doc.content.length) break;

      start = Math.max(0, end - overlapChars);
      index++;
    }
  }

  return chunks;
}