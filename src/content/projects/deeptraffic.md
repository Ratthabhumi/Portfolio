---
title: DeepTraffic
tagline: A traffic forecast that says how wrong it might be.
summary: One-hour-ahead traffic forecasts with measured uncertainty, comparing a PyTorch network with XGBoost and simple baselines on US highway data.
order: 3
category: Machine learning research
role: Student researcher
period: '2026'
stack: [Python 3.12, PyTorch, XGBoost, scikit-learn, pandas, Streamlit, pytest]
links:
  - { label: Read the source, url: 'https://github.com/Ratthabhumi/DeepTraffic/tree/fe120ac5b23392ba268300db2b3a41c2c2440afe' }
  - { label: See the test results, url: 'https://github.com/Ratthabhumi/DeepTraffic/tree/fe120ac5b23392ba268300db2b3a41c2c2440afe/results' }
  - { label: Read the dataset audit, url: 'https://github.com/Ratthabhumi/DeepTraffic/blob/main/reports/dataset_audit.md' }
stages:
  implemented: { level: 'yes', note: 'Four models, prediction ranges, a replay app and a CO₂e scenario calculator.' }
  tested: { level: 'yes', note: '69 tests passed in a clean Windows install, per the release audit.' }
  verified: { level: partly, note: One scoring on a held-out US test year. Nothing is validated for Bangkok. }
  production: { level: 'no', note: 'A research benchmark. The app is not deployed.' }
flow:
  caption: Each step can load only the years it is allowed to see.
  steps:
    - { name: Audit, detail: 'Check 48,204 rows for gaps, copies and invalid values.' }
    - { name: Select, detail: 'Tune on training and validation data, October 2012 to September 2016.' }
    - { name: Calibrate, detail: Set the range widths on October 2016 to September 2017. }
    - { name: Freeze, detail: Commit the code and settings before the test year is opened. }
    - { name: Test once, detail: 'Score 8,665 hours from October 2017 to September 2018.' }
chart: deeptraffic-coverage
---

## Problem

A traffic forecast is usually one number, and that number hides how wrong it might be. Someone planning around it needs a range they can rely on, and a clear message when the data is too poor to forecast at all.

## Objective

Forecast hourly volume one hour ahead, attach a 90% range, and test whether that range holds. The longer aim is to support my university's area, KMITL in Lat Krabang.

## My contribution

This is my student project, started for KMITL courses in deep learning and sustainability design. It covers the data audit, the evaluation design, the models, the replay app and the written limitations.

## Technical decisions

**The split follows time.** Training, validation, calibration and test are separate periods in order. Later data is dropped when the file is loaded, so a step cannot see a period it should not use.

**The test set was opened once.** All settings were committed first. The PyTorch network had won on validation and was fixed as the app's model. XGBoost then won the test by a small margin. I kept the network, because switching would mean choosing a model on test data.

**Missing input means no forecast.** If any of the three required past volumes is absent, the app says so and shows no number. This happened for 81 of 8,760 hours.

**CO₂e stays separate from the forecast.** The calculator multiplies assumed vehicle counts and distance by published Thai emission factors. The forecast counts US vehicles, so combining the two would describe no real place.

## Implementation

The network takes 41 inputs: volumes from 1, 24 and 168 hours earlier, plus calendar features. It has two hidden layers of 128 and 64 units. XGBoost and the network each had 18 configurations to tune on the same samples and inputs.

The ranges use split conformal prediction, with a width for each hour of the day and a separate set for workdays and days off.

## Testing and verification

- The project's release audit records 69 passing tests in a clean Windows environment, and committed results that reproduce.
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

## Limitations

- The data covers one direction of one US highway station. Nothing here applies to KMITL or Lat Krabang without local data.
- Average coverage hides weak spots. It falls to 84.1% in December and 80.3% on US federal holidays.
- The test year is now used. Any improvement needs new, unseen data for a fair score.
- The models know nothing about crashes, roadworks or weather.
- User evidence is thin, and the current version of the app has not been tested with anyone.

The dataset is Hogue, J. (2019), [Metro Interstate Traffic Volume](https://doi.org/10.24432/C5X60B), UCI Machine Learning Repository, CC BY 4.0.
