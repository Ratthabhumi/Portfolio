---
title: EIMS
tagline: Collect evidence from a machine that has no network.
summary: An infrastructure evidence prototype. A USB auditor collects Windows event logs offline, and a web platform imports, deduplicates and explains them.
order: 4
category: Infrastructure systems
role: Cooperative education project author
period: '2026'
stack: [Python, FastAPI, PostgreSQL 16, pgvector, Redis, Next.js, TypeScript, Docker Compose, Prometheus, Grafana]
links:
  - { label: Read the source, url: 'https://github.com/Ratthabhumi/EIMS' }
  - { label: See the benchmark method, url: 'https://github.com/Ratthabhumi/EIMS/blob/main/docs/BENCHMARK_RESULTS.md' }
stages:
  implemented: { level: 'yes', note: 'USB auditor, import pipeline, search, timeline, analyzer and dashboard.' }
  tested: { level: 'yes', note: 37 ingestion tests pass with a mocked database and analyzer. }
  verified: { level: partly, note: The project report documents one dataset followed from import to dashboard. }
  production: { level: 'no', note: 'An academic prototype, never a production system at Kanematsu or its customers.' }
flow:
  caption: Evidence travels by USB, and every finding points back to its event.
  steps:
    - { name: Collect, detail: A portable auditor reads host details and event logs without installing anything. }
    - { name: Carry, detail: A structured JSON report travels on the USB drive. }
    - { name: Import, detail: The API validates the report and links it to an asset. }
    - { name: Deduplicate, detail: A SHA-256 fingerprint skips events already stored. }
    - { name: Prioritise, detail: 'The most severe events go first, at most 10 per import.' }
    - { name: Explain, detail: Similar known events are retrieved and a finding is saved for review. }
---

## Problem

Some Windows machines cannot run a monitoring agent or reach a central server. When one fails, the evidence sits in local event logs and someone writes notes by hand. Later, it is hard to trace a conclusion back to the event behind it.

## Objective

Collect evidence from a disconnected machine without installing software, bring it into one place, and keep a link from every finding to its source.

## My contribution

I developed EIMS as my cooperative education project during my placement at Kanematsu Electronics (Thailand). It is a local academic prototype and was separate from the infrastructure work I supported there.

## Technical decisions

**The auditor brings its own Python.** An embedded runtime on the USB drive means the target machine needs no Python, installer or network. Queries are read-only, and output goes to the drive.

**The same report can be imported twice.** Each event gets a SHA-256 fingerprint from its asset, channel, provider, record number and time. Repeats are counted and skipped.

**The analyzer has a limit.** It looks at no more than 10 new events per import, most severe first. That keeps the cost predictable and leaves the judgement to a person.

**Vectors live in PostgreSQL.** pgvector holds the embeddings next to the relational data, so there is no separate vector database to run.

## Implementation

The backend is a modular FastAPI application with PostgreSQL, Redis and PgBouncer. A Next.js dashboard shows assets, event evidence, findings, search and a timeline. Docker Compose runs the stack on one machine.

## Testing and verification

- **37 ingestion tests** pass. They cover normalising events, deduplication, priority order and links to the source. The database and analyzer are mocked.
- **One dataset** was followed through the import chain in the project report: 49 stored events, 10 linked findings, a filtered API response and the dashboard view.

## Results

The search benchmark used 10,000 synthetic assets and 90,000 synthetic log and metric rows, with 30 runs per endpoint on one machine.

| Query | Median | 95th percentile |
|---|---|---|
| Global search | 38 ms | 62 ms |
| Timeline, critical events only | 55 ms | 67 ms |
| Timeline, no filter | 217 ms | 270 ms |

## What went wrong

An early version of that benchmark contained a `TRUNCATE ... CASCADE` that ran against the application database and erased rows in four tables. The loss is documented in the repository. The demo data was rebuilt and labelled as reconstructed, and the benchmark now has a guard against running that way again.

## Limitations

- Deduplication works for imports made one after another. Two identical imports at the same moment could both be stored.
- The stack runs as single instances, with no failover.
- It is not a certified forensic tool, and its findings are suggestions for a person to check.
- Sanitized screenshots are not available yet, so none are shown here.
