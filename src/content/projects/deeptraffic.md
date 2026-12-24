---
title: DeepTraffic
tagline: A traffic forecast that says how wrong it might be.
summary: 'One-hour-ahead traffic forecasts with measured uncertainty, comparing a PyTorch network with XGBoost and simple baselines on US highway data.'
category: Machine learning research
updatedAt: 2026-12-24
published: true
featured: true
order: 3
tone: white
card: left
visual: forecast-week
sections: [evidence, decisions, flow, gallery, architecture]

implementationStatus: { level: 'yes', note: 'Four forecast models with ranges, two image classifiers, and a live browser app.' }
testingStatus: { level: 'yes', note: '121 Python tests and 24 JavaScript tests pass on Linux.' }
verificationStatus: { level: 'partly', note: One scoring on a held-out US test year. The KMITL speed study has no independent test yet. }
productionReadiness: { level: 'no', note: 'A research demo on historical data. It is live, but it is not a traffic service.' }

brief:
  problem: 'A forecast is usually one number, and that number hides how wrong it might be.'
  contribution: 'I designed the data audit, the time split and the single-use test year, then compared four models.'
  result: Both trained models halve the error of simple baselines on US highway data. The live app replays that history, not current traffic.

heroImage:
  src: ../../assets/projects/deeptraffic/app.png
  alt: 'The DeepTraffic app forecasting 5,890 vehicles for 08:00 on 15 May 2018, with a range from 5,410 to 6,370 and the counted value of 5,433'
gallery:
  - src: ../../assets/projects/deeptraffic/app.png
    alt: 'The DeepTraffic app forecasting 5,890 vehicles for 08:00 on 15 May 2018, with a range from 5,410 to 6,370 and the counted value of 5,433'
    caption: 'The first version of the app, in Streamlit. It says on every screen that this is historical US data. This copy was trained again on Linux, so its numbers differ slightly from the published ones.'
technology: [Python 3.12, PyTorch, XGBoost, scikit-learn, pandas, JavaScript, ONNX Runtime Web, pytest]
repositoryLink: https://github.com/Ratthabhumi/DeepTraffic
demoLink:
  url: https://deeptraffic.vercel.app
  note: 'The app runs in your browser on historical data. It does not show live traffic.'
otherLinks:
  - { label: See the test results, url: 'https://github.com/Ratthabhumi/DeepTraffic/tree/fe120ac5b23392ba268300db2b3a41c2c2440afe/results' }
  - { label: Read the dataset audit, url: 'https://github.com/Ratthabhumi/DeepTraffic/blob/main/reports/dataset_audit.md' }
  - { label: Read the image classifier report, url: 'https://github.com/Ratthabhumi/DeepTraffic/blob/main/docs/scene/REPORT.md' }

metrics:
  - value: '90.3%'
    label: 'of 8,665 test hours inside the 90% range'
    kind: local
    verification: rerun
    measuredAt: 2026-12-23
    source: Committed forecasts scored against a fresh UCI download
    url: https://github.com/Ratthabhumi/DeepTraffic/tree/fe120ac5b23392ba268300db2b3a41c2c2440afe/results
  - value: '152'
    label: 'vehicles per hour, the average error. The best simple baseline has 288'
    kind: local
    verification: rerun
    measuredAt: 2026-12-23
    source: Committed forecasts scored against a fresh UCI download
    url: https://github.com/Ratthabhumi/DeepTraffic/tree/fe120ac5b23392ba268300db2b3a41c2c2440afe/results
  - value: '121 of 121'
    label: Python tests passed
    kind: local
    verification: rerun
    measuredAt: 2026-12-24
    source: 'Test suite in the repository, on Linux'
    url: https://github.com/Ratthabhumi/DeepTraffic/tree/main/tests

evidence:
  - claim: The data is what it says
    check: SHA-256 of a fresh download from UCI
    result: Matches the audited file
    kind: local
    verification: rerun
    measuredAt: 2026-12-23
    source: reports/dataset_audit.md
    url: https://github.com/Ratthabhumi/DeepTraffic/blob/main/reports/dataset_audit.md
  - claim: The code works
    check: '121 Python and 24 JavaScript tests on Linux'
    result: 'All 145 passed'
    kind: local
    verification: rerun
    measuredAt: 2026-12-24
    source: Test suites in the repository
    url: https://github.com/Ratthabhumi/DeepTraffic/tree/main/tests
  - claim: The published score is right
    check: Committed forecasts scored again on the fresh data
    result: 'Same result: 152.0 error, 90.3% in range'
    kind: local
    verification: rerun
    measuredAt: 2026-12-23
    source: results/ in the repository
    url: https://github.com/Ratthabhumi/DeepTraffic/tree/fe120ac5b23392ba268300db2b3a41c2c2440afe/results
  - claim: Training again gives the same model
    check: Retrain from scratch on Linux
    result: 'Close, not identical: 151.3 error'
    kind: local
    verification: rerun
    measuredAt: 2026-12-23
    source: 'The project was set up on Windows, and its strict check reports a mismatch on Linux'
  - claim: The image classifiers work on new cameras
    check: '752 pictures from 17 camera views not used in training, all in Singapore'
    result: 'ResNet50 84.6% right, EfficientNet-B0 83.4%'
    kind: real-world
    verification: recorded
    measuredAt: 2026-12
    source: docs/scene/REPORT.md
    url: https://github.com/Ratthabhumi/DeepTraffic/blob/main/docs/scene/REPORT.md

decisions:
  - chose: Split the data by time
    over: A random split
    because: 'Neighbouring hours are alike, so a random split would leak the answers.'
  - chose: 'Open the test year once, after committing every setting'
    over: Checking the score along the way
    because: A test that is looked at twice becomes training data.
  - chose: 'Keep the network, although XGBoost won the test slightly'
    over: Switching to the test winner
    because: Switching would mean choosing a model on test data.
  - chose: Show no forecast when a past hour is missing
    over: Filling the gap with a guess
    because: 'A confident number from missing data is worse than none. This happened for 81 of 8,760 hours.'

flow:
  caption: Each step can load only the years it is allowed to see.
  steps:
    - { name: Audit, detail: 'Check 48,204 rows for gaps, copies and invalid values.' }
    - { name: Select, detail: 'Tune on training and validation data, October 2012 to September 2016.' }
    - { name: Calibrate, detail: Set the range widths on October 2016 to September 2017. }
    - { name: Freeze, detail: Commit the code and settings before the test year is opened. }
    - { name: Test once, detail: 'Score 8,665 hours from October 2017 to September 2018.' }

architecture:
  caption: Data moves one way in time. No step can load a year it should not see.
  columns:
    - name: Data
      parts:
        - { name: Public I-94 counts, detail: '48,204 hourly rows from UCI, Minnesota, USA' }
        - { name: Checksum and audit, detail: Stops if the file is not the audited one, check: true }
    - name: Models
      parts:
        - { name: Two baselines, detail: Historical average and same hour last week }
        - { name: XGBoost, detail: '18 settings tried' }
        - { name: PyTorch network, detail: '41 inputs, layers of 128 and 64' }
    - name: Range
      parts:
        - { name: Calibration year, detail: Sets a width for each hour of the day }
        - { name: Test year, detail: Opened once after the settings were committed, check: true }
    - name: App
      parts:
        - { name: Browser app, detail: 'Forecast, range and what was really counted, with no server' }
        - { name: No forecast, detail: Shown when a needed past hour is missing, check: true }

limitations:
  - The volume forecast covers one direction of one US highway station. It does not apply to KMITL or Lat Krabang.
  - 'The KMITL study is about the speed of tracked vehicles, not how many there are. A simple 7-day rule matched its neural network, so the network is not shown to be needed.'
  - 'The image classifiers learned from Singapore expressways. They have not been tested on Thai roads.'
  - 'Average coverage hides weak spots. It falls to 84.1% in December and 80.3% on US federal holidays. The best month, August, reaches 94.7%.'
  - 'The test year is now used. Any improvement needs new, unseen data for a fair score.'
  - 'The models know nothing about crashes, roadworks or weather.'
  - 'User evidence is thin, and the current version of the app has not been tested with anyone.'
---

## Problem

A traffic forecast is usually one number, and that number hides how wrong it might be. Someone planning around it needs a range they can rely on, and a clear message when the data is too poor to forecast at all.

## Objective

Forecast hourly volume one hour ahead, attach a 90% range, and test whether that range holds. The longer aim is to support my university's area, KMITL in Lat Krabang.

## My contribution

This is my student project, started for KMITL courses in deep learning and sustainability design. It covers the data audit, the evaluation design, the models, the apps and the written limitations.

## Implementation

The network takes 41 inputs: volumes from 1, 24 and 168 hours earlier, plus calendar features. It has two hidden layers of 128 and 64 units. XGBoost and the network each had 18 configurations to tune on the same samples and inputs.

The ranges use split conformal prediction, with a width for each hour of the day and a separate set for workdays and days off.

The [browser app](https://deeptraffic.vercel.app) runs the same models on the visitor's device, without a server. It also holds two separate studies:

- **Traffic pictures.** ResNet50 and EfficientNet-B0 sort one camera picture into free flow, moderate or heavy.
- **Speeds near KMITL.** A replay of 2024 and 2025 that forecasts average speed one day ahead.

Neither one feeds the traffic volume forecast.

## Testing and verification

- 121 Python tests and 24 JavaScript tests pass, in a Linux run on 24 December 2026. I did not rerun the browser tests for this page.
- Scoring the committed forecasts against a fresh copy of the public data gives the published network results again: an average error of 152.0 and 90.3% inside the range.
- Training from scratch on Linux gives close but not identical numbers: an average error of 151.3 instead of 152.0.
- The dataset is pinned by SHA-256, and the audit script stops if the file differs.
- The two trained models were compared by resampling whole weeks, because neighbouring hours are not independent.

## Results

Test period, 8,665 hours. Volumes are vehicles per hour. MAE is the average size of the error.

| Model | MAE | RMSE | Inside the range (target 90%) |
|---|---|---|---|
| Historical average | 288.0 | 497.4 | 91.3% |
| Same hour last week | 343.8 | 658.9 | 88.7% |
| XGBoost | 146.8 | 236.2 | 91.7% |
| PyTorch network | 152.0 | 240.0 | 90.3% |

Both trained models cut the average error of the best simple baseline by about half. The network shows no advantage over XGBoost here.

On 503 pictures from familiar cameras, EfficientNet-B0 was right 89.9% of the time and ResNet50 86.9%. On 752 pictures from new camera views they scored 83.4% and 84.6%, too close to rank. Always answering "free flow" would be right about 63% of the time.

The dataset is Hogue, J. (2019), [Metro Interstate Traffic Volume](https://doi.org/10.24432/C5X60B), UCI Machine Learning Repository, CC BY 4.0.

## CO₂e is kept apart

The app also has a CO₂e calculator. It multiplies assumed vehicle counts and distance by published Thai emission factors. The forecast counts US vehicles, so combining the two would describe no real place.
