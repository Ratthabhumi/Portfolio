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

implementationStatus: { level: 'yes', note: 'The tool uploads files, reads them with OCR, reads formulas on my machine, keeps correction history, searches, and has REST, MCP, and a public demo.' }
testingStatus: { level: 'yes', note: '95 tests and 24 end-to-end checks pass, on synthetic documents.' }
verificationStatus: { level: 'partly', note: 'I measured 60 of my own images. Paper scans and real invoices are not measured.' }
productionReadiness: { level: 'partly', note: 'I use it on my own machine, and it has backup and restore scripts. It is not ready as a public service.' }

brief:
  problem: 'I wanted usable text, the original file left unchanged, and a way to fix mistakes without losing what the OCR first read.'
  built: 'A web page, REST API and MCP server that read a document, show each line next to the original, and store my corrections beside the first reading.'
  contribution: 'This is my own project. I set the scope, the architecture, and the acceptance tests, and I tested it before accepting the work. Claude wrote much of the code under my direction. You can see that in the commit history. I use the tool on my own machine.'
  result: 'On 30 photographed slides, OpenThai read 4.7% of characters wrong and Tesseract read 50.1%. Formulas and charts are not counted. The numbers describe only these slides, and accuracy on real invoices is not measured yet.'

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
  - chose: Job queue
    because: 'I used PostgreSQL as the job queue instead of Redis and Celery. One database is enough for work limited by the CPU, and interrupted jobs are queued again at startup.'
  - chose: Search
    because: 'I search with all spaces removed instead of using a Thai word segmenter. Trigram matching works for both languages without guessing where words end.'
  - chose: PDF text
    because: 'I check each PDF page before trusting its text. Many Thai PDFs look right on screen and hold corrupted text underneath.'
  - chose: OCR engines
    because: 'I put the OCR engines behind a replaceable adapter. I started with Tesseract. When OpenThai read my own images better, I could switch without changing the API.'

flow:
  caption: 'One document, from upload to a correction that keeps the machine''s answer.'
  steps:
    - { name: Store, detail: 'The upload is saved unchanged, and its SHA-256 is recorded.' }
    - { name: Queue, detail: The document row in PostgreSQL is also the job. }
    - { name: Choose a source, detail: A sound PDF text layer is used as it is. A corrupted one goes to OCR. }
    - { name: Recognise, detail: 'OpenThai reads the page, and formulas become LaTeX. Tesseract then reads the same page again. If it finds a number or an English word that OpenThai left out, the app adds it and asks me to check it. It never replaces what OpenThai read. If OpenThai cannot read a page, Tesseract takes it over.' }
    - { name: Return, detail: 'The result comes back as text, Markdown, JSON, and a searchable PDF, with a box and a score for each OCR line.' }
    - { name: Correct, detail: 'A correction is stored beside the OCR text. The earlier result stays. If I run OCR again, the earlier result is kept too, and the searchable PDF uses the corrected text.' }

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
  - 'I have not measured accuracy on paper scans, invoices, or forms.'
  - 'OpenThai can skip a digit that stands alone. Tesseract now reads the page too, fills in what is missing, and shows a warning. I have only seen this work on one synthetic invoice, where it brought back the quantities 1 and 2. It will not catch a misread digit, a whole missing line, or missing Thai words.'
  - 'Formula reading misses single symbols inside a sentence. The demo does not have formula reading at all.'
  - 'It cannot read chart values or handwriting, or pick out fields such as a total. Tables come out as lines of text.'
  - 'The released image still uses Tesseract. To get OpenThai, you have to build from source.'
  - 'A high score can still be wrong. Tesseract read "$1" on one slide as "$4" and gave it 84.'
  - 'There is no HTTPS setup, user accounts, key rotation, or monitoring, and backups only run when someone starts or schedules them. Keep a normal install on a private network.'
---

## Why I built it

I built this because I kept needing the text from screenshots, photos of slides, and PDFs. Typing it out again was slow. The OCR tools I tried did not always handle Thai and English on the same page.

Thai is harder to search because there are no spaces between words. Many Thai PDFs look fine on screen, but the text you copy out is garbage.

## Implementation

The web page, REST API, MCP endpoint, and OCR worker all run in one Python process. REST and MCP use the same code underneath, so a file uploaded through one can be read through the other. Each API key belongs to one tenant and only sees that tenant's documents.

OpenThai does the main reading, both on my machine and in the demo. My machine also runs two models that find formulas and write them as LaTeX. The demo has 512 MB of memory, so it runs OpenThai in a low-memory mode and skips formulas.

In the demo, a large page full of text can run out of time for the second Tesseract read. You then get OpenThai's text alone, with a warning.

## Testing

The 95 tests cover the second read. The 24 end-to-end checks do not, because they ran with Tesseract alone. Those checks cover Thai and English, keeping tenants apart over REST and MCP, and recovering after the process is killed in the middle of a job. After a crash, all 7 documents were intact and the job resumed.

A 40-page scanned PDF took 40 seconds, and the server used 173 MB of memory at its peak.

GitHub Actions is set up to run the tests, the end-to-end checks, and a Docker Compose restart test on every push.

## Results

I ran both engines on 60 of my own images, on a PC without a GPU. The table shows the share of characters each one read wrong.

| Images | OpenThai | Tesseract 5 |
|---|---|---|
| 30 phone screenshots | 9.4% | 13.7% |
| 30 photographed slides | 4.7% | 50.1% |

The screenshots were picked at random from 985. I put five slides in the set on purpose because Tesseract had returned nothing for them. Formulas and charts are not counted, and the numbers only describe these 60 images.

On the slides, the app returned 24 formulas and got 23 right. I did not count the ones it missed, so this does not tell you how many it finds.

An AI assistant wrote the reference text and checked it against the images line by line. I went through all 60 pages myself, but only quickly. I did not run this comparison again for this page. The benchmark date is 25 Dec 2026, from [docs/benchmark.md](https://github.com/Ratthabhumi/OCR_Center/blob/main/docs/benchmark.md).
