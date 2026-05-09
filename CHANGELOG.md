
---

# CHANGELOG.md 初版

```md
# Changelog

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