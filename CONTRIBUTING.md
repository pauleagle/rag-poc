# Contributing

This project is currently a local proof-of-concept.

## Development Principles

1. Keep the first version simple.
2. Prefer observable intermediate files.
3. Avoid adding vector database complexity before keyword retrieval works.
4. Every generated answer should be traceable to source chunks.
5. Do not mix project-specific confidential data into reusable external knowledge sources.

## Suggested Workflow

1. Add or update sources in `config/source-config.json`.
2. Run `npm run ingest`.
3. Test queries with `npm run query -- "question"`.
4. Inspect retrieved chunks before tuning prompts or models.

## Roadmap

- v0.1: keyword retrieval
- v0.2: embedding generation
- v0.3: vector search
- v0.4: llm-router integration
- v0.5: model-fit-profiler evaluation