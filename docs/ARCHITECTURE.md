# Architecture and component boundaries

## Current implementation

The current repository is a client-side React + TypeScript application built with Vite. It uses local synthetic TypeScript records and browser-only state. There is no API or persistence layer.

```mermaid
flowchart LR
    A[synthetic segment / event records] --> B[Overview dashboard]
    A --> C[Road segment register]
    A --> D[Evidence review queue]
    C --> E[Segment detail panel]
    D --> F[Session-local reviewer status]
    B --> G[Client-side CSV export]
    C --> G
    D --> G
    H[Local video chooser] -. filename only .-> I[Demo queue indicator]
```

## Proposed production boundary

```mermaid
flowchart TD
    A[Authorised video source] --> B[Secure ingestion and validation]
    B --> C[Pre-processing and privacy controls]
    C --> D[Versioned candidate-generation model]
    D --> E[Candidate event store]
    E --> F[Human reviewer console]
    F --> G[Reviewed evidence register]
    G --> H[Segment-level aggregation]
    H --> I[Field review and engineering judgement]
    I --> J[Intervention follow-up and evaluation]
```

This is a proposal for future work, not a description of deployed services in this repository.

## Key code boundaries

- `src/data/demo.ts`: synthetic data models and example values.
- `src/App.tsx`: application shell, view composition, interface state and demo interactions.
- `src/lib/export.ts`: generic client-side CSV creation.
- `src/styles.css`: application design system and responsive layouts.

## Future backend interfaces to define

Before implementing a server, agree on a versioned schema for source media, source permissions, segment geometry, event candidate, reviewer decision, model version, evidence provenance, retention deadline and field follow-up. Avoid treating any candidate-event field as a validated fact until a reviewer confirms it.
