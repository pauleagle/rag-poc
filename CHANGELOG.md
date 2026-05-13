# Changelog

## [0.2.2] - 2026-05-13

### Changed

- Updated source folder paths to match the current `personal-ai-runtime` layout:
  - `../../knowledge/external-source/ai-coding-dictionary`
  - `../../knowledge/external-source/ai-engineering-hub/raw/clone/ai-engineering-hub`
- Added configurable RAG data file paths under `paths` in `config/rag-config.json`:
  - `paths.chunksFile`
  - `paths.embeddingsFile`
- Updated ingest, embedding build, query, and embedding retrieval scripts to read chunk and embedding file locations from `rag-config.json` instead of hard-coded `data/...` paths.
- Excluded Python virtual environment folders from source ingestion:
  - `.venv`
  - `venv`

### Docs

- Updated `README.md` to document the current `poc-modules` and `knowledge` directory layout.
- Documented the configured chunk and embedding output paths.
- Updated usage notes to reference `paths.embeddingsFile` instead of a fixed embeddings file path.

## [0.2.1] - 2026-05-09

### Improved

- Improved embedding retrieval for project-oriented document search.
- Added metadata to chunk embedding text:
  - `source_id`
  - `file`
  - `content`
- Added keyword/path boost on top of cosine similarity in embedding retrieval.
- Added important-term matching for project and tool names such as RAG, agentic, CrewAI, GroundX, DeepSeek, MCP, and Ollama.
- Added stronger scoring for important terms found in file paths than in chunk content.
- Added a small `README.md` preference for embedding retrieval.
- Added downranking for data, sample, and JSON chunks.

### Fixed

- Fixed a TypeScript build error in `src/llm/answerWithContext.ts` by correcting the `buildPrompt` import path.

### Observed

- Rebuilt embeddings successfully with:

  ```bash
  npm run build:embeddings
  ```

- Embedding retrieval for the query below now prioritizes the expected project README files:

  ```text
  List the projects related to agentic RAG and CrewAI, and summarize what each project does.
  ```

  ```text
  agentic_rag_deepseek\README.md
  agentic_rag\README.md
  ```

- Keyword retrieval still returns the expected project README files:

  ```text
  agentic_rag\README.md
  agentic_rag_deepseek\README.md
  ```

### Notes

- Pure embedding retrieval worked, but was not sufficient for project-oriented search.
- Project-oriented RAG retrieval benefits from metadata-aware scoring.
- File path and README signals are important when the user is asking for projects, examples, or repository contents.
- The current embedding retrieval is now closer to a lightweight hybrid approach:

  ```text
  finalScore = cosineSimilarity + keywordPathBoost
  ```

### Next

- Compare `keyword` vs `embedding` retrieval across a small fixed query set.
- Add JSONL evaluation logging for:
  - query
  - retrieval mode
  - topK
  - retrieved files
  - retrieval time
  - LLM model
  - LLM generation time
  - total time
  - answer quality notes
- Consider adding an explicit `hybrid` retrieval mode later if keyword and embedding scoring need to remain separately tunable.

## [0.2.0] - 2026-05-09

### Added

- Added embedding-based retrieval using Ollama `nomic-embed-text`.
- Added embedding configuration in `rag-config.json`.
- Added `ChunkEmbedding` type for persisted chunk vectors.
- Added Ollama embedding client using `/api/embeddings`.
- Added `build:embeddings` script to generate `data/embeddings/embeddings.json`.
- Added cosine similarity search for semantic retrieval.
- Added same-file deduplication for embedding retrieval results.
- Added retrieval mode switch:
  - `keyword`
  - `embedding`

### Changed

- Updated `retrieveTopK()` to support async retrieval.
- Updated query pipeline to pass `ragConfig` into retrieval.
- Retrieval can now use semantic similarity instead of keyword-only scoring.

### Notes

- `nomic-embed-text` improves retrieval quality, especially for semantic matching and Chinese queries over English documents.
- It does not directly speed up answer generation.
- LLM generation remains the main runtime bottleneck.

## [0.1.2] - 2026-05-09

### Improved

- Improved RAG prompt guardrails for more stable answer generation.
- Clarified that RAG always means Retrieval-Augmented Generation.
- Added stricter rules to prevent the model from:
  - rewriting or imagining the user question
  - hallucinating URLs
  - inventing tools, sources, or file paths
  - merging multiple projects into one system
  - repeating prompt instructions in the final answer
- Required answer sources to use only `source_id` and `file` from the retrieved context.
- Required `file` paths to be copied exactly from the context instead of being shortened to generic names like `README.md`.
- Refined insufficient-data handling:
  - only say “目前資料不足，無法確認” when the context is truly insufficient
  - allow partial answers when the context contains enough information
  - limit uncertainty notes to gaps directly related to the user’s question
- Improved output format for project-oriented RAG answers:
  - answer summary
  - related projects
  - purpose
  - main technologies
  - source reference
  - uncertainty notes

### Added

- Added timing logs to the query pipeline:
  - retrieval elapsed time
  - LLM answer generation elapsed time
  - total query pipeline elapsed time
- Added runtime diagnostics for:
  - configured `topK`
  - retrieval mode
  - selected LLM model
  - retrieved chunk count
  - context character count

### Observed

- `topK=2` now correctly limits retrieved chunks.
- Improved keyword retrieval successfully returns the expected project README files for the query:

  ```text
  List the projects related to agentic RAG and CrewAI, and summarize what each project does.
  ```

## [0.1.1] - 2026-05-09

### Improved

- Improved keyword retrieval scoring.
- Added stop-word filtering for English and Chinese query terms.
- Added important-term weighting for RAG, agentic, CrewAI, MCP, Ollama, GroundX, etc.
- Added path-based scoring so project folder names can improve retrieval quality.
- Added README.md preference for project-oriented queries.
- Added penalty for data/sample JSON chunks.
- Added same-file deduplication for retrieved chunks.
- Added prompt guardrails to reduce hallucinated URLs and irrelevant context usage.

### Observed

- Retrieval for `agentic RAG CrewAI` now correctly returns:
  - `agentic_rag/README.md`
  - `agentic_rag_deepseek/README.md`

## [0.1.0] - 2026-05-08

### Added

- Initial RAG POC project structure.
- Local source folder scanning.
- Markdown / text / JSON file loading.
- Basic chunk generation.
- Keyword-based retrieval.
- RAG prompt builder.
- Ollama `/api/generate` client.
- CLI scripts:
  - `npm run ingest`
  - `npm run query -- "..."`
