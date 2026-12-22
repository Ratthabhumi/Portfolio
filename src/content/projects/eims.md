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
tone: sky
visual: import-twice
brief:
  problem: Some Windows machines have no network. When one fails, its evidence stays on it and people write notes by hand.
  contribution: I built it as my cooperative education project, separate from the infrastructure work at the company.
  result: A working academic prototype that keeps every finding linked to its event. It was never a production system.
architecture:
  caption: The offline machine and the platform never connect. A USB drive is the only link.
  columns:
    - name: Offline machine
      parts:
        - { name: USB auditor, detail: 'Brings its own Python, installs nothing' }
        - { name: JSON report, detail: Host details and recent event logs }
    - name: Import
      parts:
        - { name: FastAPI, detail: Validates the report and finds its asset }
        - { name: SHA-256 fingerprint, detail: Skips events already stored, check: true }
        - { name: Analyzer, detail: At most 10 new events per import }
    - name: Storage
      parts:
        - { name: PostgreSQL 16, detail: 'Assets, events and findings' }
        - { name: pgvector, detail: Finds similar known events }
        - { name: Redis, detail: Cache and queue }
    - name: Dashboard
      parts:
        - { name: Next.js, detail: 'Assets, evidence, search and timeline' }
        - { name: Link to source, detail: Each finding names its event, check: true }
evidence:
  - { claim: Import logic is correct, check: '37 automated tests with a mocked database, rerun on 22 December 2026', result: 37 passed, url: 'https://github.com/Ratthabhumi/EIMS/blob/main/tests/test_sprint13_evidence_ingestion.py' }
  - { claim: Nothing is stored twice, check: The same synthetic report imported twice into a running copy, result: '18 stored, then 18 skipped' }
  - { claim: The whole chain works on field data, check: 'One dataset, recorded in the project report and not rerun since', result: '49 events, 10 linked findings' }
  - { claim: Search is fast enough, check: '90,000 synthetic rows, 30 runs', result: '38 ms median, 62 ms at the 95th percentile', url: 'https://github.com/Ratthabhumi/EIMS/blob/main/docs/BENCHMARK_RESULTS.md' }
shots:
  - src: ../../assets/eims/evidence.png
    alt: The EIMS dashboard showing 18 collected events for a demo computer and a table of ten analysed events with their event ID, provider and severity
    caption: The dashboard after the synthetic import. Ten findings, each with its event ID and source.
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
- **A synthetic report** of 18 events was imported twice into a running copy on 23 December 2026. The first import stored 18 and analysed 10. The second stored none and skipped all 18.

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
- For each analysed event, the analyzer tries public web search and translation services. A site that needs evidence to stay inside its network would have to switch that off first.
- The import run and screenshot on this page use a synthetic report, not a real machine.
