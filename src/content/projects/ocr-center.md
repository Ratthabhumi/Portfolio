---
title: OCR_Center
tagline: Thai and English OCR that never loses the original.
summary: Thai and English OCR for images and PDFs, with a web UI, REST API and MCP tools. Every result traces back to an unchanged original file.
order: 1
category: Document intelligence
role: Owner and engineering lead
period: '2026'
stack: [Python, FastAPI, PostgreSQL 16, pg_trgm, Tesseract 5, pypdfium2, OCRmyPDF, MCP, Docker Compose, GitHub Actions]
links:
  - { label: Try the live demo, url: 'https://ocr-center-demo.onrender.com' }
  - { label: Read the source, url: 'https://github.com/Ratthabhumi/OCR_Center' }
  - { label: See the verification run, url: 'https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/VERIFICATION.md' }
stages:
  implemented: { level: 'yes', note: 'Upload, OCR, correction, search, REST, MCP and a public demo.' }
  tested: { level: 'yes', note: '29 tests and 24 end-to-end checks on synthetic documents.' }
  verified: { level: partly, note: '30 real screenshots measured. No accuracy figure for scans, invoices or slides.' }
  production: { level: 'no', note: 'Runs on a private machine. The public demo is a limited mode.' }
flow:
  caption: One document, from upload to a correction that keeps the machine's answer.
  steps:
    - { name: Store, detail: The upload is saved unchanged and its SHA-256 recorded. }
    - { name: Queue, detail: The document row in PostgreSQL is also the job. }
    - { name: Choose a source, detail: A sound PDF text layer is used as is. A corrupted one goes to OCR. }
    - { name: Recognise, detail: Tesseract reads Thai and English. Weak pages can get one retry at twice the size. }
    - { name: Return, detail: 'Text, Markdown, JSON and searchable PDF, with a box and score per OCR line.' }
    - { name: Correct, detail: A person's edit is stored beside the OCR text and never replaces it. }
tone: mist
visual: ocr-scan
brief:
  problem: Thai has no spaces between words, and many Thai PDFs hide a corrupted text layer. Ordinary search and copying both fail.
  contribution: I set the scope, architecture and acceptance tests. Claude wrote much of the code under my direction.
  result: Text, boxes and scores for every line, plus search that works in Thai. Accuracy on real scans is not measured yet.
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
evidence:
  - { claim: The code does what its tests say, check: '29 automated tests with real PostgreSQL and Tesseract, rerun on 22 December 2026', result: 29 passed, url: 'https://github.com/Ratthabhumi/OCR_Center/tree/main/tests' }
  - { claim: The whole service works together, check: 24 end-to-end checks on a live server, result: 24 passed, url: 'https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/VERIFICATION.md' }
  - { claim: A crash loses nothing, check: Kill the process during a job and restart it, result: 'All 7 documents intact, job resumed' }
  - { claim: It reads real screenshots, check: 30 phone screenshots picked at random from 985, result: '0.148 line error rate, preliminary' }
shots:
  - src: ../../assets/ocr-center/ocr-lines-confidence.png
    alt: OCR_Center with a synthetic invoice open, a box around each detected line and a confidence score beside each line of text
    caption: The running app in demo mode. The invoice is a synthetic test file.
  - src: ../../assets/ocr-center/search-thai.png
    alt: OCR_Center search results for the Thai word for Bangkok, listing three matching documents
    caption: A search for กรุงเทพ finds it inside กรุงเทพมหานคร.
---

## Problem

I kept needing the text inside screenshots, photographed slides and PDF files. Retyping it was slow, and the OCR tools I tried did not always handle mixed Thai and English the way I needed.

Thai adds its own difficulties. There are no spaces between words, so ordinary word search fails. Many Thai PDFs also carry a text layer that looks fine on screen but is corrupted underneath.

## Objective

Keep the original file, make the extracted text useful, and let people fix mistakes without losing what the machine first said.

## My contribution

I own the project. I decided the scope, architecture and technology, set the engineering direction, and handled testing and acceptance. I run it on my own machine.

I built it with AI assistance. Claude wrote much of the code under my direction, and the commit history shows it.

## Technical decisions

**PostgreSQL is the job queue.** Workers claim documents with `FOR UPDATE SKIP LOCKED`, and jobs interrupted by a crash are queued again at startup. This removes Redis and Celery from the system. The cost is that throughput is limited by one database, which is well above what CPU-bound OCR needs here.

**Search ignores spaces.** Full-text search needs word boundaries that Thai does not have. I search a copy of the text with all spaces removed, using trigram matching. It works for both languages without a Thai word segmenter.

**Each PDF page is checked before its text is trusted.** The pipeline looks for misplaced Thai marks and private-use characters. A bad page goes to OCR and the result carries a warning.

**Tesseract, for now.** I compared it with PaddleOCR on synthetic Thai files, where Tesseract made far fewer errors. PaddleOCR ran with a reduced input size to fit in memory, so this is a result for my setup and not a verdict. The engine sits behind a small adapter so it can be replaced.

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

## Limitations

- No accuracy figures exist for photographed slides, paper scans, invoices or forms.
- Tables come out as lines of text. There is no table extraction.
- A high confidence score does not mean the text is right. One slide said "$1" and was read as "$4" with a score of 84.
- HTTPS setup, user accounts, key rotation, tested backups and monitoring are not in place, so a normal install belongs on a private network.
- The demo runs on free hosting and sleeps when idle. The first load can take about a minute.
