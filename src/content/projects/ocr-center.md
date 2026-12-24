---
title: OCR_Center
tagline: Thai and English OCR that never loses the original.
summary: 'Thai and English OCR for images and PDFs, with a web UI, REST API and MCP tools. Every result traces back to an unchanged original file.'
category: Document intelligence
updatedAt: 2026-12-24
published: true
featured: true
order: 1
tone: mist
card: right
visual: ocr-scan
homeShows: image
sections: [gallery, flow, decisions, architecture, evidence]

implementationStatus: { level: 'yes', note: 'Upload, OCR, correction, search, REST, MCP and a public demo.' }
testingStatus: { level: 'yes', note: '73 tests and 24 end-to-end checks on synthetic documents. One OpenThai test needs its model and was not run.' }
verificationStatus: { level: 'partly', note: '60 real images measured, but no person has checked the reference text. No figure for paper scans or invoices.' }
productionReadiness: { level: 'no', note: Runs on a private machine. The public demo is a limited mode. }

brief:
  problem: 'Thai has no spaces between words, and many Thai PDFs hide a corrupted text layer. Ordinary search and copying both fail.'
  contribution: 'I set the scope, architecture and acceptance tests. Claude wrote much of the code under my direction.'
  result: 'Text, boxes and scores for every line, plus search that works in Thai. On 30 screenshots, OpenThai read 9.9% of characters wrong and Tesseract 15.4%.'

heroImage:
  src: ../../assets/projects/ocr-center/ocr-lines-confidence.png
  alt: 'OCR_Center with a synthetic invoice open, a box around each detected line and a confidence score beside each line of text'
gallery:
  - src: ../../assets/projects/ocr-center/ocr-lines-confidence.png
    alt: 'OCR_Center with a synthetic invoice open, a box around each detected line and a confidence score beside each line of text'
    caption: The app in demo mode on 21 December 2026. The invoice is a synthetic test file.
  - src: ../../assets/projects/ocr-center/search-thai.png
    alt: 'OCR_Center search results for the Thai word for Bangkok, listing three matching documents'
    caption: A search for กรุงเทพ finds it inside กรุงเทพมหานคร.
technology: [Python, FastAPI, PostgreSQL 16, pg_trgm, OpenThai OCR, Tesseract 5, pypdfium2, OCRmyPDF, MCP, Docker Compose, GitHub Actions]
repositoryLink: https://github.com/Ratthabhumi/OCR_Center
demoLink:
  url: https://ocr-center-demo.onrender.com
  note: 'The demo reads with Tesseract. It runs on free hosting and sleeps when idle. The first load can take a minute, or need a second try.'
otherLinks:
  - { label: See the verification run, url: 'https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/VERIFICATION.md' }

metrics:
  - value: '73 of 74'
    label: 'automated tests passed. One was skipped, because it needs the OpenThai model'
    kind: local
    verification: rerun
    measuredAt: 2026-12-24
    source: 'Test suite in the repository, with real PostgreSQL and Tesseract'
    url: https://github.com/Ratthabhumi/OCR_Center/tree/main/tests
  - value: '24 of 24'
    label: end-to-end checks passed
    kind: end-to-end
    verification: rerun
    measuredAt: 2026-12-24
    source: scripts/verify_e2e.py on Linux with Tesseract
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/scripts/verify_e2e.py
  - value: '9.9%'
    label: 'of characters read wrong by OpenThai on 30 real screenshots. Tesseract had 15.4%'
    kind: real-world
    verification: recorded
    measuredAt: 2026-12
    source: docs/benchmark.md. No person has checked the reference text
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/benchmark.md

evidence:
  - claim: The code does what its tests say
    check: '74 automated tests with real PostgreSQL and Tesseract'
    result: '73 passed, 1 skipped'
    kind: local
    verification: rerun
    measuredAt: 2026-12-24
    source: Test suite in the repository
    url: https://github.com/Ratthabhumi/OCR_Center/tree/main/tests
  - claim: The whole service works together
    check: '24 checks on a live server, with synthetic documents'
    result: '24 passed'
    kind: end-to-end
    verification: rerun
    measuredAt: 2026-12-24
    source: scripts/verify_e2e.py on Linux with Tesseract
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/scripts/verify_e2e.py
  - claim: A crash loses nothing
    check: Kill the process during a job and restart it
    result: 'All 7 documents intact, job resumed'
    kind: end-to-end
    verification: rerun
    measuredAt: 2026-12-24
    source: scripts/verify_e2e.py on Linux with Tesseract
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/scripts/verify_e2e.py
  - claim: It reads real screenshots
    check: '30 phone screenshots picked at random from 985'
    result: 'OpenThai 9.9% wrong, Tesseract 15.4%, provisional'
    kind: real-world
    verification: recorded
    measuredAt: 2026-12
    source: docs/benchmark.md
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/benchmark.md

decisions:
  - chose: PostgreSQL as the job queue
    over: Redis and Celery
    because: 'One database is enough for work limited by the CPU, and interrupted jobs are queued again at startup.'
  - chose: Search with all spaces removed
    over: A Thai word segmenter
    because: Thai has no spaces between words. Trigram matching works for both languages without guessing where words end.
  - chose: Check each PDF page before trusting its text
    over: Using the text layer as it is
    because: Many Thai PDFs look right on screen and hold corrupted text underneath.
  - chose: 'OCR engines behind a replaceable adapter'
    over: Building around one engine
    because: 'I started with Tesseract. When OpenThai read my own images better, I could switch without changing the API.'

flow:
  caption: 'One document, from upload to a correction that keeps the machine''s answer.'
  steps:
    - { name: Store, detail: The upload is saved unchanged and its SHA-256 recorded. }
    - { name: Queue, detail: The document row in PostgreSQL is also the job. }
    - { name: Choose a source, detail: A sound PDF text layer is used as is. A corrupted one goes to OCR. }
    - { name: Recognise, detail: 'The chosen engine reads Thai and English. With Tesseract, weak pages can get one retry at twice the size.' }
    - { name: Return, detail: 'Text, Markdown, JSON and searchable PDF, with a box and score per OCR line.' }
    - { name: Correct, detail: A person's edit is stored beside the OCR text and never replaces it. }

architecture:
  caption: One Python process and one database. REST and MCP share the same service code.
  columns:
    - name: Comes in through
      parts:
        - { name: Web page, detail: 'Upload, read, correct and search' }
        - { name: REST API, detail: Each key belongs to one tenant }
        - { name: MCP tools, detail: The same documents for AI assistants }
    - name: Gets processed by
      parts:
        - { name: Text-layer check, detail: Rejects corrupted PDF text and sends the page to OCR, check: true }
        - { name: OCR worker, detail: 'OpenThai on my own install, Tesseract as the fallback and in the demo' }
        - { name: Human correction, detail: Stored beside the machine's text, check: true }
    - name: Is kept in
      parts:
        - { name: PostgreSQL 16, detail: 'Results, search index and the job queue' }
        - { name: Original file, detail: 'Never changed, and matched by SHA-256', check: true }

limitations:
  - 'No accuracy figures exist for paper scans, invoices or forms.'
  - 'OpenThai is an option to turn on. The released image and the public demo read with Tesseract, which does badly on photographed slides.'
  - Tables come out as lines of text. There is no table extraction.
  - 'A high confidence score does not mean the text is right. One slide said "$1" and was read as "$4" with a score of 84.'
  - 'HTTPS setup, user accounts, key rotation, tested backups and monitoring are not in place, so a normal install belongs on a private network.'
  - The demo runs on free hosting and sleeps when idle. The first load can take about a minute.
---

## Problem

I kept needing the text inside screenshots, photographed slides and PDF files. Retyping it was slow, and the OCR tools I tried did not always handle mixed Thai and English the way I needed.

Thai adds its own difficulties. There are no spaces between words, so ordinary word search fails. Many Thai PDFs also carry a text layer that looks fine on screen but is corrupted underneath.

## Objective

Keep the original file, make the extracted text useful, and let people fix mistakes without losing what the machine first said.

## My contribution

I own the project. I decided the scope, architecture and technology, set the engineering direction, and handled testing and acceptance. I run it on my own machine.

I built it with AI assistance. Claude wrote much of the code under my direction, and the commit history shows it.

## Implementation

One Python process serves the web UI, REST API, MCP endpoint and OCR worker. REST and MCP call the same service code, so a document uploaded through one can be read through the other. Each API key maps to a tenant, and document queries filter on it.

## Testing and verification

- **73 of 74 automated tests** passed on 24 December 2026 with real PostgreSQL and Tesseract. The other one needs the OpenThai model and was skipped.
- **24 of 24 end-to-end checks** passed the same day against a live service. They cover both languages, tenant isolation over REST and MCP, and recovery after the process is killed during a job.
- **A 40-page scanned PDF** finished in 45 seconds with 178 MB peak server memory.

GitHub Actions is set up to run the tests, the end-to-end checks and a Docker Compose restart test on every push.

## Results

I compared two engines on 60 of my own images, on a PC without a GPU. The numbers are the share of characters read wrong.

| Images | OpenThai | Tesseract 5 |
|---|---|---|
| 30 phone screenshots | 9.9% | 15.4% |
| 30 photographed slides | 3.3% | 47.4% |

OpenThai is now the engine I use on my own machine, with Tesseract as the fallback for a page it cannot read. The slide set deliberately includes five slides that Tesseract had returned empty.

An AI assistant transcribed the reference text and no person has checked it, so these figures are provisional. I did not rerun this benchmark for this page.
