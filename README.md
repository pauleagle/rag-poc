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
poc-modules/
  rag-poc/
    config/
    data/
      chunks/
      embeddings/
    scripts/
    src/

knowledge/
  external-source/
    ai-coding-dictionary/
    ai-engineering-hub/
      RAG-SOURCE.md
      source-manifest.md
      raw/
        clone/
          ai-engineering-hub/
```

## Configuration

- Source folders: `config/source-config.json`
- RAG settings: `config/rag-config.json`
- Chunks output file: `paths.chunksFile` in `config/rag-config.json`
- Embeddings output file: `paths.embeddingsFile` in `config/rag-config.json`
- Default retrieval mode: `embedding`
- Default embedding model: `nomic-embed-text`
- Default LLM model: `gemma3:4b`

Current source roots:

- `../../knowledge/external-source/ai-coding-dictionary`
- `../../knowledge/external-source/ai-engineering-hub/raw/clone/ai-engineering-hub`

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

- Chunks: configured by `paths.chunksFile`
- Embeddings: configured by `paths.embeddingsFile`

## Notes

- Ollama must be running locally before embedding or query commands.
- Embedding retrieval requires the file configured by `paths.embeddingsFile`.
- If chunks are regenerated, rebuild embeddings before querying in embedding mode.
