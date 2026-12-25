---
title: OCR_Center
tagline: Thai and English OCR that never loses the original.
summary: 'Thai and English OCR for images and PDFs, with a web UI, REST API and MCP tools. Every result traces back to an unchanged original file.'
category: Document intelligence
updatedAt: 2026-12-26
published: true
featured: true
order: 1
tone: mist
card: right
visual: ocr-scan
homeShows: image
sections: [gallery, flow, decisions, architecture, evidence]

implementationStatus: { level: 'yes', note: 'Upload, OCR, formulas, correction history, search, REST, MCP and a public demo.' }
testingStatus: { level: 'yes', note: '95 tests and 24 end-to-end checks pass, on synthetic documents.' }
verificationStatus: { level: 'partly', note: '60 real images measured. An AI assistant checked the reference line by line, I only looked through it. No figure for paper scans or invoices.' }
productionReadiness: { level: 'no', note: Runs on a private machine. The public demo is a limited mode. }

brief:
  problem: 'Thai has no spaces between words, and many Thai PDFs hide a corrupted text layer. Ordinary search and copying both fail.'
  contribution: 'I set the scope, architecture and acceptance tests. Claude wrote much of the code under my direction.'
  result: 'A tool I use on my own machine. On 30 photographed slides, OpenThai read 4.7% of characters wrong and Tesseract 50.1%.'

heroImage:
  src: ../../assets/projects/ocr-center/review-formulas.png
  alt: 'OCR_Center with a synthetic slide on the left and its text on the right, including two formulas read as LaTeX and drawn again, with a score for each line'
gallery:
  - src: ../../assets/projects/ocr-center/review-formulas.png
    alt: 'OCR_Center with a synthetic slide on the left and its text on the right, including two formulas read as LaTeX and drawn again, with a score for each line'
    caption: 'The review screen on 25 December 2026, reading formulas with OpenThai. The slide is synthetic, made for this picture.'
  - src: ../../assets/projects/ocr-center/search-thai.png
    alt: 'OCR_Center search results for the Thai word for Bangkok, listing two matching documents'
    caption: A search for กรุงเทพ finds it inside กรุงเทพมหานคร.
technology: [Python, FastAPI, PostgreSQL 16, pg_trgm, OpenThai OCR, Tesseract 5, PP-DocLayoutV3, Pix2Text MFR, pypdfium2, pikepdf, MCP, Docker Compose, GitHub Actions]
repositoryLink: https://github.com/Ratthabhumi/OCR_Center
demoLink:
  url: https://ocr-center-demo.onrender.com
  note: 'The demo reads with OpenThai, but not formulas. Do not upload private documents. It runs on free hosting and sleeps when idle. The first load can take a minute, or need a second try.'
otherLinks:
  - { label: See the verification run, url: 'https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/VERIFICATION.md' }

metrics:
  - value: '95 of 95'
    label: automated tests passed
    kind: local
    verification: rerun
    measuredAt: 2026-12-26
    source: 'Test suite in the repository, with real PostgreSQL, Tesseract and OpenThai'
    url: https://github.com/Ratthabhumi/OCR_Center/tree/main/tests
  - value: '24 of 24'
    label: end-to-end checks passed
    kind: end-to-end
    verification: rerun
    measuredAt: 2026-12-26
    source: scripts/verify_e2e.py on Linux with Tesseract
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/scripts/verify_e2e.py
  - value: '4.7%'
    label: 'of characters read wrong by OpenThai on 30 photographed slides. Tesseract had 50.1%'
    kind: real-world
    verification: recorded
    measuredAt: 2026-12-25
    source: docs/benchmark.md. An AI assistant checked the reference text
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/benchmark.md

evidence:
  - claim: The code does what its tests say
    check: '95 automated tests with real PostgreSQL, Tesseract, OpenThai and the formula models'
    result: '95 passed'
    kind: local
    verification: rerun
    measuredAt: 2026-12-26
    source: Test suite in the repository
    url: https://github.com/Ratthabhumi/OCR_Center/tree/main/tests
  - claim: The whole service works together
    check: '24 checks on a live server, with synthetic documents'
    result: '24 passed'
    kind: end-to-end
    verification: rerun
    measuredAt: 2026-12-26
    source: scripts/verify_e2e.py on Linux with Tesseract
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/scripts/verify_e2e.py
  - claim: A crash loses nothing
    check: Kill the process during a job and restart it
    result: 'All 7 documents intact, job resumed'
    kind: end-to-end
    verification: rerun
    measuredAt: 2026-12-26
    source: scripts/verify_e2e.py on Linux with Tesseract
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/scripts/verify_e2e.py
  - claim: It reads real screenshots
    check: '30 phone screenshots picked at random from 985'
    result: 'OpenThai 9.4% wrong, Tesseract 13.7%'
    kind: real-world
    verification: recorded
    measuredAt: 2026-12-25
    source: docs/benchmark.md
    url: https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/benchmark.md
  - claim: It reads formulas
    check: '30 photographed slides, compared with the images by an AI assistant'
    result: '23 of the 24 formulas it returned were right'
    kind: real-world
    verification: recorded
    measuredAt: 2026-12-25
    source: docs/benchmark.md. Formulas it missed were not counted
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
    - { name: Recognise, detail: 'OpenThai reads the page, and formulas become LaTeX. Tesseract fills in numbers and English words it left out, or takes over a page it cannot read.' }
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
        - { name: OCR worker, detail: 'OpenThai with formula reading. Tesseract fills gaps and is the fallback' }
        - { name: Human correction, detail: Stored beside the machine's text, check: true }
    - name: Is kept in
      parts:
        - { name: PostgreSQL 16, detail: 'Results, search index and the job queue' }
        - { name: Original file, detail: 'Never changed, and matched by SHA-256', check: true }

limitations:
  - 'No accuracy figures exist for paper scans, invoices or forms.'
  - 'OpenThai can miss a digit that stands alone. Tesseract now reads each page too, fills such gaps and adds a warning. That is proven only on one synthetic invoice, where the missing quantities 1 and 2 came back. It does not catch a misread digit, a whole missing line or missing Thai words.'
  - 'Formula reading misses single symbols inside a sentence, and the demo does not offer it.'
  - 'It reads no values from charts, no handwriting, and no fields such as a total. Tables come out as lines of text.'
  - 'The released image still reads with Tesseract. OpenThai needs a build from source.'
  - 'A high confidence score does not mean the text is right. With Tesseract, one slide said "$1" and was read as "$4" with a score of 84.'
  - 'HTTPS setup, user accounts, key rotation, automatic backups and monitoring are not in place, so a normal install belongs on a private network.'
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

OpenThai is the main engine on my machine and in the demo. On my machine, two more models find formulas and write them as LaTeX. The demo has only 512 MB of memory, so it runs OpenThai in a low-memory mode without formulas.

Both also read each page a second time with Tesseract. It adds numbers and English words that OpenThai left out, with a warning to check them, and never replaces OpenThai's text. On the demo, a large page full of text can run out of time for this. It then shows OpenThai's text alone, with a warning.

Reading a document again keeps the earlier result, and every correction stays in the history. The searchable PDF uses the corrected text.

## Testing and verification

- **95 of 95 automated tests** passed on 26 December 2026 with real PostgreSQL, Tesseract, OpenThai and the formula models.
- **24 of 24 end-to-end checks** passed the same day against a live service reading with Tesseract. They cover both languages, tenant isolation over REST and MCP, and recovery after the process is killed during a job.
- **A 40-page scanned PDF** finished in 40 seconds with 173 MB peak server memory.

These runs used the version with the second read. The automated tests cover it. The end-to-end checks read with Tesseract alone, so they do not.

GitHub Actions is set up to run the tests, the end-to-end checks and a Docker Compose restart test on every push.

## Results

I compared two engines on 60 of my own images, on a PC without a GPU. The numbers are the share of characters read wrong.

| Images | OpenThai | Tesseract 5 |
|---|---|---|
| 30 phone screenshots | 9.4% | 13.7% |
| 30 photographed slides | 4.7% | 50.1% |

The slide set deliberately includes five slides that Tesseract had returned empty. The figures leave out formulas and charts, and they describe these 60 images only.

Formula reading returned 24 formulas on the slides, and 23 were right. Formulas it missed were not counted, so this is not a detection rate.

An AI assistant wrote the reference text and compared it with the images line by line. I looked through all 60 pages, but only quickly. I did not rerun this benchmark for this page.
