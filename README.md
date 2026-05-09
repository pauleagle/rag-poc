# rag-poc

Local RAG proof-of-concept for Personal AI Runtime.

## Goal

This project verifies the minimal RAG flow:

1. Scan local external knowledge sources
2. Load markdown / text / json files
3. Split documents into chunks
4. Retrieve relevant chunks by keyword search
5. Build a RAG prompt
6. Ask a local LLM through Ollama
7. Return an answer with source references

## Directory

```text
knowledge/
  external-source/
    ai-coding-dictionary/
    ai-engineering-hub/
  rag-poc/