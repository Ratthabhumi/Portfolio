---
title: Bitlocker_Check
tagline: Encrypt the drive, then prove it worked.
summary: 'A PowerShell tool, run from a USB drive, that turns on BitLocker for drive C:, waits until it finishes and saves a text file as evidence.'
category: Windows automation
updatedAt: 2026-12-30
published: true
featured: false
order: 5
tone: mist
card: right
visual: five-checks

implementationStatus: { level: 'yes', note: 'Turns on BitLocker for C:, follows the progress, checks the result and writes the evidence file.' }
testingStatus: { level: 'yes', note: '99 tests are recorded as passing. They simulate the Windows encryption command, and there is no CI.' }
verificationStatus: { level: 'partly', note: 'I used it during my placement. No result from a real drive is published.' }
productionReadiness: { level: 'no', note: 'A personal tool for one operator at a time. It is not a company product.' }

brief:
  problem: 'Encrypting many PCs by hand repeats the same steps on each one. It is easy to miss a step or lose a recovery key.'
  built: 'A script that does the steps in a fixed order, saves the recovery key before the long wait, and checks the drive again at the end.'
  contribution: 'My own tool. I designed it and wrote it, including the safety rules and what counts as complete.'
  result: 'It works from a USB drive as a single file. The tests use a simulated drive, so they do not show what happens on every real PC.'

technology: [PowerShell, Windows Batch, BitLocker, manage-bde]
repositoryLink: https://github.com/Ratthabhumi/Bitlocker_Check
otherLinks:
  - { label: Read the tests, url: 'https://github.com/Ratthabhumi/Bitlocker_Check/tree/main/Tests' }

metrics:
  - value: '25 of 25'
    label: 'checks passed in five simulated runs'
    kind: synthetic
    verification: rerun
    measuredAt: 2026-12-30
    source: 'End-to-end script in the repository, on Linux with PowerShell 7 and a simulated drive'
    url: https://github.com/Ratthabhumi/Bitlocker_Check/blob/main/Tests/BitLocker-C-Audit.E2E.Tests.ps1
  - value: '99 of 99'
    label: 'tests recorded as passing when the tool was finished'
    kind: local
    verification: recorded
    measuredAt: 2026-09-02
    source: 'Commit message in the repository. 74 unit and safety tests, and the 25 simulated checks'
    url: https://github.com/Ratthabhumi/Bitlocker_Check/commits/main/

evidence:
  - claim: It follows the right steps
    check: 'Five simulated runs: a new PC, encryption at 47%, a restart request, a second run, and an old file that says complete'
    result: '25 of 25 checks passed'
    kind: synthetic
    verification: rerun
    measuredAt: 2026-12-30
    source: End-to-end script in the repository
    url: https://github.com/Ratthabhumi/Bitlocker_Check/blob/main/Tests/BitLocker-C-Audit.E2E.Tests.ps1
  - claim: The safety rules hold
    check: '74 unit and safety tests, run again on Linux with PowerShell 7'
    result: '71 passed. The other 3 depend on Windows paths'
    kind: local
    verification: rerun
    measuredAt: 2026-12-30
    source: Unit tests in the repository
    url: https://github.com/Ratthabhumi/Bitlocker_Check/blob/main/Tests/BitLocker-C-Audit.Tests.ps1

decisions:
  - chose: Trust the drive, not the file
    over: Reading the result of an earlier run
    because: 'An old evidence file can say complete while the drive is at 47%. The script always asks Windows again.'
  - chose: Save the recovery key before the wait
    over: Writing everything at the end
    because: 'Encryption takes a long time. If someone unplugs the USB drive halfway, the key is already saved.'
  - chose: Ask before a restart
    over: Restarting by itself
    because: 'The person at the PC may have work open.'
  - chose: 'Work on drive C: only'
    over: A setting for the drive letter
    because: 'A typing mistake should not encrypt the wrong drive. A command for another drive is blocked with an error.'

flow:
  caption: 'One PC, from plugging in the USB drive to a saved result.'
  steps:
    - { name: Read, detail: 'Ask Windows for the live status of drive C:.' }
    - { name: Key, detail: Add a recovery password if there is none. An existing one is kept. }
    - { name: Encrypt, detail: 'Turn BitLocker on. If Windows needs a restart, save the evidence and ask first.' }
    - { name: Save, detail: Write the recovery key and the status to the evidence file before the wait. }
    - { name: Wait, detail: Check the progress until it reaches 100%. }
    - { name: Verify, detail: Read the status again and check five conditions. }

architecture:
  caption: Everything runs on the PC itself. Nothing is sent over the network.
  columns:
    - name: USB drive
      parts:
        - { name: One .bat file, detail: Asks for administrator rights and needs no other file }
        - { name: Evidence file, detail: 'New runs are added to it. It is never overwritten' }
    - name: Script
      parts:
        - { name: Drive guard, detail: 'Blocks a command for any drive except C:', check: true }
        - { name: Status reader, detail: Reads the text that manage-bde prints }
        - { name: Final check, detail: Five conditions must all be true, check: true }
    - name: Windows
      parts:
        - { name: manage-bde, detail: Always started from the Windows system folder }
        - { name: BitLocker, detail: 'Encrypts drive C:' }

limitations:
  - 'The tests simulate the Windows encryption command. They never encrypt a real drive.'
  - 'It reads the English text that manage-bde prints. Windows in another language may not work.'
  - 'The evidence file holds the real recovery key as plain text, so it has to be stored like a password.'
  - 'It only handles drive C:, one PC at a time, and does not send keys to a server or Active Directory.'
  - 'There is no CI, so someone has to run the tests on Windows before each change.'
---

## Implementation

The main script is PowerShell. A batch version holds the same script in one file, because that is easier to carry on a USB drive and start with a double-click.

Every call to `manage-bde` goes through one function. It refuses any drive except `C:`, and it starts the program by its full path in the Windows folder, so a file with the same name on the USB drive cannot run instead.

Pressing `Q` or `Ctrl+C` stops the script. It does not decrypt the drive, and Windows may carry on encrypting.

## Testing

The five simulated runs replace `manage-bde` with fixed answers. They check that encryption is not started twice, that an existing recovery password is kept, and that a second run adds to the evidence file.

I ran both test files again on Linux with PowerShell 7 on 30 December 2026. All 25 simulated checks passed, and 71 of the 74 unit tests. The three that failed need Windows paths. The record of all 99 passing is from 2 September 2026.
