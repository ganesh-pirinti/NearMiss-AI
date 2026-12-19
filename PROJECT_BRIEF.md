# NearMiss AI — Project Brief

## One-line description
NearMiss AI is a human-reviewed road-safety intelligence workflow intended to help road teams organise authorised video observations, inspect candidate traffic conflicts, and prioritise locations for further validation.

## Problem hypothesis
Potentially dangerous interactions may happen repeatedly before a severe crash occurs, but road teams can struggle to turn large amounts of video or observational material into a consistent, reviewable evidence register. The product hypothesis is that candidate event triage plus segment-level aggregation may help teams decide where to investigate first.

This is a hypothesis to be evaluated, not a demonstrated result from the current codebase.

## Intended users
- Road-safety engineers and highway authorities
- Researchers studying traffic conflicts and road-user interactions
- Field-review teams assessing a road segment or junction

## Proposed workflow
1. Collect video or observations only from sources whose use is authorised.
2. Generate candidate conflict indicators with a validated model (future work).
3. Ask a human reviewer to inspect the relevant context and evidence.
4. Aggregate reviewed events by a consistently defined road segment.
5. Prioritise a field investigation using evidence, exposure and local context.
6. Evaluate outcomes after any intervention using suitable follow-up data.

## Guardrails
- A candidate event is not automatically a true near miss.
- A prioritisation index is not a calibrated crash probability.
- Exact speed estimation requires proper calibration or trusted telemetry.
- No automated enforcement or intervention is part of this concept.
- Production use requires data authorisation, privacy protections, validation, field testing and accountable human decisions.

## What this repository demonstrates today
A frontend navigation structure, synthetic dashboard, segment register and detail view, review queue, session-local review actions, local file selection affordance and CSV download utilities. It is a product-workflow demonstration, not the deployed AI system.
