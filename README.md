# rag-poc

Local RAG proof-of-concept for Personal AI Runtime.

## Goal

This project verifies the minimal RAG flow:

1. Scan local external knowledge sources
2. Load markdown / text / json files
3. Split documents into chunks
4. Retrieve relevant chunks by keyword or embedding search
5. Build a RAG prompt
6. Ask a local LLM through Ollama
7. Return an answer with source references

## Current scope

- Local folder source scanning
- Markdown / text / JSON loading
- Character-based chunk generation with overlap
- Keyword retrieval with simple scoring rules
- Embedding retrieval with Ollama `nomic-embed-text`
- Same-file deduplication for retrieved chunks
- Prompt guardrails for source-grounded answers
- Ollama `/api/generate` answer generation

## Directory

```text
knowledge/
  external-source/
    ai-coding-dictionary/
    ai-engineering-hub/
  rag-poc/
    config/
    data/
      chunks/
      embeddings/
    scripts/
    src/
```

## Configuration

- Source folders: `config/source-config.json`
- RAG settings: `config/rag-config.json`
- Default retrieval mode: `embedding`
- Default embedding model: `nomic-embed-text`
- Default LLM model: `gemma3:4b`

## Usage

Run the pipeline in order:

```bash
npm run ingest
npm run build:embeddings
npm run query -- "List the projects related to agentic RAG and CrewAI, and summarize what each project does."
```

For keyword-only retrieval, change `retrieval.mode` in `config/rag-config.json`:

```json
{
  "retrieval": {
    "topK": 2,
    "mode": "keyword"
  }
}
```

## Outputs

- Chunks: `data/chunks/chunks.json`
- Embeddings: `data/embeddings/embeddings.json`

## Notes

- Ollama must be running locally before embedding or query commands.
- Embedding retrieval requires `data/embeddings/embeddings.json`.
- If chunks are regenerated, rebuild embeddings before querying in embedding mode.
