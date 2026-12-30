---
# Copy this file to src/content/projects/<slug>.md. The file name becomes the address.
# Put quotes around any text that has a comma, a colon or a # in it.

title: Project name
tagline: One line that says what it does.
summary: 'Up to 200 characters. Used in the project list, search results and shared links.'
category: Backend systems
updatedAt: 2026-12-23

# false keeps the project off the public site. Change it to true when the checklist is done.
published: false

# Each status takes 'yes', 'partly' or 'no' in quotes, and a note that says why.
implementationStatus: { level: 'yes', note: 'What exists and runs.' }
testingStatus: { level: 'partly', note: 'What is covered by tests, and what is not.' }
verificationStatus: { level: 'no', note: 'Whether anyone has used it on real input.' }
productionReadiness: { level: 'no', note: 'What is missing before others can depend on it.' }

brief:
  problem: 'What was going wrong, and for whom.'
  built: 'What exists now, in one sentence.'
  contribution: 'What you did yourself, and what others or AI tools did.'
  result: 'Where it stands today.'

limitations:
  - 'At least one thing it does not do.'

# Everything below is optional. Delete the # at the start of each line you want.

# featured: true          # adds a full-width band on the home page and the project list
# order: 5                # lower comes first
# tone: mist              # mist, ink, white or sky
# card: right             # picture on the right, left, or wide
# technology: [Python, PostgreSQL]
# repositoryLink: https://github.com/Ratthabhumi/your-repo
# demoLink:
#   url: https://example.com
#   note: 'Runs on free hosting and sleeps when idle. The first load can take a minute.'

# heroImage:
#   src: ../../assets/projects/your-slug/overview.png
#   alt: 'What the screenshot shows, for someone who cannot see it'
# gallery:
#   - src: ../../assets/projects/your-slug/result.png
#     alt: 'What the screenshot shows'
#     caption: 'Why it matters. Say if the data is synthetic.'

# metrics:                # up to three
#   - value: '12 of 12'
#     label: automated tests passed
#     kind: local         # synthetic, local, end-to-end, real-world or production
#     verification: rerun # rerun or recorded
#     measuredAt: 2026-12-23
#     source: 'Test suite in the repository, on Windows 11'
#     url: https://github.com/Ratthabhumi/your-repo/actions

# evidence:
#   - claim: What you say is true
#     check: 'How you checked it'
#     result: 'What came out'
#     kind: local
#     verification: rerun
#     measuredAt: 2026-12-23
#     source: Where the result is recorded

# decisions:
#   - chose: What you picked
#     over: What you turned down (optional)
#     because: 'Why, in one sentence.'

# flow:
#   caption: 'What moves through the system.'
#   steps:
#     - { name: Collect, detail: 'What happens first.' }
#     - { name: Report, detail: 'What happens last.' }

# architecture:
#   caption: 'The main idea of the design.'
#   columns:
#     - name: Input
#       parts:
#         - { name: Web page, detail: 'What it does' }
#         - { name: Validator, detail: 'What it checks', check: true }

---

## Problem

Who had the problem, and what it cost them.

## Objective

What the project had to achieve.

## My contribution

What you decided and built. Name the parts that others or AI tools wrote.

## Implementation

How it works.

## Testing and verification

What you ran, on what data, and what came out.

## Results

What changed. Leave out anything you did not measure.
