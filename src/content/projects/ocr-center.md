---
title: OCR_Center
tagline: Thai and English OCR that never loses the original.
summary: 'Thai and English OCR for images and PDFs, with a web UI, REST API and MCP tools. Every result traces back to an unchanged original file.'
category: Document intelligence
updatedAt: 2026-12-23
published: true
featured: true
order: 1
tone: mist
card: right
visual: ocr-scan
homeShows: image
sections: [gallery, flow, decisions, architecture, evidence]

implementationStatus: { level: 'yes', note: 'Upload, OCR, correction, search, REST, MCP and a public demo.' }
testingStatus: { level: 'yes', note: '29 tests and 24 end-to-end checks on synthetic documents.' }
verificationStatus: { level: 'partly', note: '30 real screenshots measured. No accuracy figure for scans, invoices or slides.' }
productionReadiness: { level: 'no', note: Runs on a private machine. The public demo is a limited mode. }

brief:
  problem: 'Thai has no spaces between words, and many Thai PDFs hide a corrupted text layer. Ordinary search and copying both fail.'
  contribution: 'I set the scope, architecture and acceptance tests. Claude wrote much of the code under my direction.'
  result: 'Text, boxes and scores for every line, plus search that works in Thai. Accuracy on real scans is not measured yet.'

heroImage:
  src: ../../assets/projects/ocr-center/ocr-lines-confidence.png
  alt: 'OCR_Center with a synthetic invoice open, a box around each detected line and a confidence score beside each line of text'
gallery:
  - src: ../../assets/projects/ocr-center/ocr-lines-confidence.png
    alt: 'OCR_Center with a synthetic invoice open, a box around each detected line and a confidence score beside each line of text'
    caption: The running app in demo mode. The invoice is a synthetic test file.
  - src: ../../assets/projects/ocr-center/search-thai.png
    alt: 'OCR_Center search results for the Thai word for Bangkok, listing three matching documents'
    caption: A search for กรุงเทพ finds it inside กรุงเทพมหานคร.
technology: [Python, FastAPI, PostgreSQL 16, pg_trgm, Tesseract 5, pypdfium2, OCRmyPDF, MCP, Docker Compose, GitHub Actions]
repositoryLink: https://github.com/Ratthabhumi/OCR_Center
demoLink:
  url: https://ocr-center-demo.onrender.com
  note: 'The demo runs on free hosting and sleeps when idle. The first load can take a minute, or need a second try.'
otherLinks:
  - { label: See the verification run, url: 'https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/VERIFICATION.md' }

metrics:
  - value: '29 of 29'
    label: automated tests passed
    kind: local
    verification: rerun
    measuredAt: 2026-12-22
    source: 'Test suite in the repository, with real PostgreSQL and Tesseract'
    url: https://github.com/Ratthabhumi/OCR_Center/tree/main/tests
  - value: '24 of 24'
    label: end-to-end checks passed
    kind: end-to-end
    verification: recorded
    measuredAt: 2026-12-21
    source: docs/VERIFICATION.md
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/VERIFICATION.md
  - value: '0.148'
    label: line error rate on 30 real screenshots
    kind: real-world
    verification: recorded
    measuredAt: 2026-12
    source: docs/benchmark.md. The reference text has not been checked independently
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/benchmark.md

evidence:
  - claim: The code does what its tests say
    check: '29 automated tests with real PostgreSQL and Tesseract'
    result: '29 passed'
    kind: local
    verification: rerun
    measuredAt: 2026-12-22
    source: Test suite in the repository
    url: https://github.com/Ratthabhumi/OCR_Center/tree/main/tests
  - claim: The whole service works together
    check: '24 checks on a live server, with synthetic documents'
    result: '24 passed'
    kind: end-to-end
    verification: recorded
    measuredAt: 2026-12-21
    source: docs/VERIFICATION.md
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/VERIFICATION.md
  - claim: A crash loses nothing
    check: Kill the process during a job and restart it
    result: 'All 7 documents intact, job resumed'
    kind: end-to-end
    verification: recorded
    measuredAt: 2026-12-21
    source: docs/VERIFICATION.md
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/VERIFICATION.md
  - claim: It reads real screenshots
    check: '30 phone screenshots picked at random from 985'
    result: '0.148 line error rate, preliminary'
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
  - chose: 'Tesseract, behind a replaceable adapter'
    over: PaddleOCR
    because: 'Tesseract made far fewer errors on synthetic Thai files. PaddleOCR ran at a reduced size to fit in memory, so this holds for my setup only.'

flow:
  caption: 'One document, from upload to a correction that keeps the machine''s answer.'
  steps:
    - { name: Store, detail: The upload is saved unchanged and its SHA-256 recorded. }
    - { name: Queue, detail: The document row in PostgreSQL is also the job. }
    - { name: Choose a source, detail: A sound PDF text layer is used as is. A corrupted one goes to OCR. }
    - { name: Recognise, detail: Tesseract reads Thai and English. Weak pages can get one retry at twice the size. }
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
        - { name: Tesseract worker, detail: Reads Thai and English behind a replaceable adapter }
        - { name: Human correction, detail: Stored beside the machine's text, check: true }
    - name: Is kept in
      parts:
        - { name: PostgreSQL 16, detail: 'Results, search index and the job queue' }
        - { name: Original file, detail: 'Never changed, and matched by SHA-256', check: true }

limitations:
  - 'No accuracy figures exist for photographed slides, paper scans, invoices or forms.'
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

- **29 automated tests** run against real PostgreSQL and Tesseract.
- **24 end-to-end checks** run against a live service. They cover both languages, tenant isolation over REST and MCP, and recovery after the process is killed during a job.
- **A 40-page scanned PDF** finished in 40 seconds with 152 MB peak server memory.

GitHub Actions is set up to run the tests, the end-to-end checks and a Docker Compose restart test on every push.

## Results

The benchmark uses 30 phone screenshots picked at random from 985 of my own images.

| Setting | Line error rate | Thai line error rate |
|---|---|---|
| Thai and English together | 0.149 | 0.120 |
| Automatic (default) | 0.148 | 0.120 |

Clean Thai text cards scored under 0.05. Tiny text in charts and video overlays scored 0.3 to 0.76. The automatic setting made no measurable difference on this set.

The reference text was transcribed during the AI-assisted work, and I have not checked it independently. Treat these figures as preliminary.
