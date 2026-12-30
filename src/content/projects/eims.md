---
title: EIMS
tagline: Collect evidence from a machine that has no network.
summary: 'An infrastructure evidence prototype. A USB auditor collects Windows event logs offline, and a web platform imports, deduplicates and explains them.'
category: Infrastructure systems
updatedAt: 2026-12-23
published: true
featured: true
order: 2
tone: sky
card: left
visual: import-twice
homeShows: image

implementationStatus: { level: 'yes', note: 'USB auditor, import pipeline, search, timeline, analyzer and dashboard.' }
testingStatus: { level: 'yes', note: '37 ingestion tests pass with a mocked database and analyzer.' }
verificationStatus: { level: 'partly', note: The project report documents one dataset followed from import to dashboard. }
productionReadiness: { level: 'no', note: 'An academic prototype, never a production system at Kanematsu or its customers.' }

brief:
  problem: 'Some Windows machines have no network. When one fails, its evidence stays on it and people write notes by hand.'
  built: 'A USB collector for Windows event logs, an import API that skips repeats, and a dashboard that links each finding to its event.'
  contribution: 'I built it as my cooperative education project, separate from the infrastructure work at the company.'
  result: A working academic prototype that keeps every finding linked to its event. It was never a production system.

heroImage:
  src: ../../assets/projects/eims/log-analyzer.png
  alt: 'The EIMS Log Analyzer with a box for pasting Event Viewer text, 117 logs analysed, 61 critical errors, a seven-day chart and a chart of event types'
gallery:
  - src: ../../assets/projects/eims/log-analyzer.png
    alt: 'The EIMS Log Analyzer with a box for pasting Event Viewer text, 117 logs analysed, 61 critical errors, a seven-day chart and a chart of event types'
    caption: 'The Log Analyzer on 30 December 2026, running on development data. The 7.74 seconds is one whole analysis on average, not the 38 ms database search below.'
  - src: ../../assets/projects/eims/evidence.png
    alt: 'The EIMS dashboard showing 18 collected events for a demo computer and a table of ten analysed events with their event ID, provider and severity'
    caption: 'The dashboard after the synthetic import. Ten findings, each with its event ID and source.'
technology: [Python, FastAPI, PostgreSQL 16, pgvector, Redis, Next.js, TypeScript, Docker Compose, Prometheus, Grafana]
repositoryLink: https://github.com/Ratthabhumi/EIMS
otherLinks:
  - { label: See the benchmark method, url: 'https://github.com/Ratthabhumi/EIMS/blob/main/docs/BENCHMARK_RESULTS.md' }

metrics:
  - value: '18, then 0'
    label: new events stored when one report was imported twice
    kind: synthetic
    verification: rerun
    measuredAt: 2026-12-23
    source: Import run on a local copy with an 18-event synthetic report
  - value: '37 of 37'
    label: ingestion tests passed
    kind: local
    verification: rerun
    measuredAt: 2026-12-22
    source: 'Test suite in the repository, with a mocked database'
    url: https://github.com/Ratthabhumi/EIMS/blob/main/tests/test_sprint13_evidence_ingestion.py
  - value: '38 ms'
    label: 'median search time over 90,000 synthetic rows'
    kind: synthetic
    verification: recorded
    measuredAt: 2026-09-10
    source: 'docs/BENCHMARK_RESULTS.md, 30 runs on one machine'
    url: https://github.com/Ratthabhumi/EIMS/blob/main/docs/BENCHMARK_RESULTS.md

evidence:
  - claim: Import logic is correct
    check: '37 automated tests with a mocked database'
    result: '37 passed'
    kind: local
    verification: rerun
    measuredAt: 2026-12-22
    source: Test suite in the repository
    url: https://github.com/Ratthabhumi/EIMS/blob/main/tests/test_sprint13_evidence_ingestion.py
  - claim: Nothing is stored twice
    check: The same synthetic report imported twice into a running copy
    result: '18 stored, then 18 skipped'
    kind: synthetic
    verification: rerun
    measuredAt: 2026-12-23
    source: Import run on a local copy
  - claim: The whole chain works on field data
    check: One dataset collected by USB
    result: '49 events, 10 linked findings'
    kind: real-world
    verification: recorded
    measuredAt: 2026-09-28
    source: 'Chapter 4 of the project report, not rerun since'
    url: https://github.com/Ratthabhumi/EIMS/blob/main/docs/report/CHAPTER_4_RESULTS_AND_VALIDATION.md
  - claim: Search is fast enough
    check: '90,000 synthetic rows, 30 runs'
    result: '38 ms median, 62 ms at the 95th percentile'
    kind: synthetic
    verification: recorded
    measuredAt: 2026-09-10
    source: docs/BENCHMARK_RESULTS.md
    url: https://github.com/Ratthabhumi/EIMS/blob/main/docs/BENCHMARK_RESULTS.md

decisions:
  - chose: A USB drive that brings its own Python
    over: Installing an agent
    because: 'The target machine needs no installer, no Python and no network.'
  - chose: 'A fingerprint from asset, channel, provider, record number and time'
    over: Trusting people to import once
    because: 'Repeats are counted and skipped, so a second import does no harm.'
  - chose: At most 10 new events analysed per import
    over: Analysing everything
    because: 'The cost stays predictable, and the most severe events go first.'
  - chose: Vectors inside PostgreSQL
    over: A separate vector database
    because: 'One less service to run, next to the data it describes.'

flow:
  caption: 'Evidence travels by USB, and every finding points back to its event.'
  steps:
    - { name: Collect, detail: A portable auditor reads host details and event logs without installing anything. }
    - { name: Carry, detail: A structured JSON report travels on the USB drive. }
    - { name: Import, detail: The API validates the report and links it to an asset. }
    - { name: Deduplicate, detail: A SHA-256 fingerprint skips events already stored. }
    - { name: Prioritise, detail: 'The most severe events go first, at most 10 per import.' }
    - { name: Explain, detail: Similar known events are retrieved and a finding is saved for review. }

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

limitations:
  - Deduplication works for imports made one after another. Two identical imports at the same moment could both be stored.
  - 'The stack runs as single instances, with no failover.'
  - 'It is not a certified forensic tool, and its findings are suggestions for a person to check.'
  - 'For each analysed event, the analyzer tries public web search and translation services. A site that needs evidence to stay inside its network would have to switch that off first.'
  - 'The import run and the evidence dashboard on this page use a synthetic report, not a real machine.'
---

## Problem

Some Windows machines cannot run a monitoring agent or reach a central server. When one fails, the evidence sits in local event logs and someone writes notes by hand. Later, it is hard to trace a conclusion back to the event behind it.

## Objective

Collect evidence from a disconnected machine without installing software, bring it into one place, and keep a link from every finding to its source.

## My contribution

I developed EIMS as my cooperative education project during my placement at Kanematsu Electronics (Thailand). It is a local academic prototype and was separate from the infrastructure work I supported there.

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
