# Update evidence

A number on this site is a claim that someone may check. Each one in `metrics` and `evidence` therefore carries four facts, and the build stops if one is missing.

| Field | Question it answers |
| --- | --- |
| `source` | Where is the result recorded? Add `url` if a visitor can open it. If they cannot, say so |
| `measuredAt` | When was it measured? This is the date of the run, not the date you edited the page |
| `kind` | What was it measured on? |
| `verification` | Did you run it again for this site, or copy it from the project's records? |

## Kinds

Use the lowest one that is true.

| `kind` | Meaning |
| --- | --- |
| `synthetic` | Made-up data, even if the system that processed it was real |
| `local` | Automated tests or a script on one computer or in CI |
| `end-to-end` | The whole system ran together, on test input |
| `real-world` | Real input, in the setting the tool is for |
| `production` | People depended on it at the time, and the result comes from that use |

## Rules

1. **Run it before you change it.** Use `rerun` only if you ran the check and saw this result. Then set `measuredAt` to that day.
2. **An old result stays old.** If you did not run it again, keep the old date and use `recorded`. Do not move the date forward.
3. **If the code changed since the run,** run it again or say so in `source`.
4. **Copy the number as it came out.** Do not round up, and give the total: `29 of 29`, not `all tests pass`.
5. **Say how it was measured.** Put the sample size, number of runs, data and machine in `check` or `source`.
6. **Report failures.** Change the status to `partly` and name the failing part.
7. **Do not estimate.** Without a measurement, leave the number out. "Not measured" is a fair limitation.
8. **A demo is not proof.** It may be asleep or offline, so link the recorded result as well.

## Example

A new test run gives 34 passes where the page says 29.

```yaml
metrics:
  - value: '34 of 34'            # was '29 of 29'
    label: automated tests passed
    kind: local
    verification: rerun
    measuredAt: 2027-02-10       # was 2026-12-23
    source: 'Test suite in the repository, with real PostgreSQL and Tesseract'
```

Then:

1. Search the same file for the old number. It may also be in `evidence`, a status note and the text below the second `---`.
2. Set `updatedAt` to today.
3. Run `npm run verify`, commit and push.

## Diagrams and the Proof Lab

These show recorded output. Replace the whole file with new output, and do not edit single numbers.

| File | What it holds |
| --- | --- |
| `src/data/ocr-scan.json` | OCR_Center output for the synthetic invoice on the case study |
| `src/data/deeptraffic-week.json` | One week of committed DeepTraffic predictions, joined with the UCI counts (CC BY 4.0) |
| `src/data/lab/ocr.json` | OCR_Center output for the same invoice at half size, with the correct text for each line |
| `src/data/lab/deeptraffic.json` | Two days from the same predictions and counts |
| `src/data/lab/eims.json` | The synthetic 18-event report that was imported into EIMS |

The Chat_HAND demonstration is a simulation of its rules in `src/scripts/lab.ts`. If the rules in the private project change, change them there and keep the note that calls it a simulation.
