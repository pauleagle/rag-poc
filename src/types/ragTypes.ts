export interface SourceConfig {
  id: string;
  type: "local_folder";
  path: string;
  enabled: boolean;
  tags: string[];
}

export interface SourceConfigFile {
  sources: SourceConfig[];
  includeExtensions: string[];
  excludeDirs: string[];
}

export interface RagConfig {
  paths: {
    chunksFile: string;
    embeddingsFile: string;
  };
  chunk: {
    maxChars: number;
    overlapChars: number;
  };
  retrieval: {
    topK: number;
    mode: "keyword" | "embedding";
  };
  embedding: {
    provider: "ollama";
    baseUrl: string;
    model: string;
  };
  llm: {
    provider: "ollama";
    baseUrl: string;
    model: string;
  };
}

export interface RawDocument {
  sourceId: string;
  filePath: string;
  relativePath: string;
  content: string;
}

export interface RagChunk {
  chunkId: string;
  sourceId: string;
  filePath: string;
  relativePath: string;
  content: string;
  metadata: {
    charLength: number;
    tags?: string[];
  };
}

export interface RetrievedChunk extends RagChunk {
  score: number;
}

export interface ChunkEmbedding {
  chunkId: string;
  sourceId: string;
  filePath: string;
  relativePath: string;
  embedding: number[];
}
