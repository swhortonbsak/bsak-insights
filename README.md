# BSAK Insights

BSAK-branded secondary assessment analytics, hosted on GitHub Pages:

https://swhortonbsak.github.io/bsak-insights/

The site and repository contain no pupil dataset. Teachers must select their own authorised Excel workbook using **Load workbook**. The file is read and analysed in memory in that browser tab. It is not uploaded, sent to a server, added to browser storage or saved by the site. **Clear data** clears the active pupil records, exports and profile. Reloading removes the loaded collection.

The original workbook is excluded from Git and deployment. There is no preloaded collection, analytics service or backend data store. The optional demonstration uses synthetic pupil records only.

## Views

- Overview: subject averages, AfL bands and CAT4 scatterplot.
- Subject comparison: grades, effort and paired comparisons for the same pupils.
- Cohort comparisons: gender, SEN, EAL and CAT4 groups.
- CAT4: baseline bands and correlation, with pupil profiles.
- Effort and support: BSAK AfL bands and pupil lists.
- Historical benchmarks: current distributions against supplied 2023–2025 benchmarks.
- Pupil explorer: filters, search, sorting and individual profiles.
- Data and methodology: calculation rules and missing values.

Click table headings to sort highest/lowest; click again to reverse. Missing values stay at the bottom. Pupil sorting covers all filtered pupils before pagination.

The workbook contains one assessment collection. Historical benchmarks do not measure individual progress. Years 7–9 use Attainment, Years 10–13 use CEG; A-level and BTEC grades are handled separately. Invalid and N/A AfL ratings are excluded from averages.

CSV export and print are optional user actions. Pupil exports contain pupil information and are saved only when the teacher explicitly exports them.

## Run locally

Run `npm start`, then open http://localhost:5182. No installation or build is needed to run the app: the Excel reader and its licence are included in `dist/assets/`.

For a single-file version, run `npm run build:standalone`. The generated `BSAK Insights.html` contains application code and synthetic demonstration data only; a school workbook must still be selected to analyse real pupils.

## Checks

Run `npm install`, then `npm test`. The source-workbook audit and interaction tests use `Copy of 1.2 2026.xlsx` from the parent directory. This file is never committed. Browser checks use `scripts/sorting-browser-test.cjs` and require Playwright and Chromium; optional environment variables are `BSAK_PLAYWRIGHT`, `BSAK_BROWSER` and `BSAK_TEST_URL`.

The privacy regression check verifies that a fresh page contains no pupil data, that the site makes no upload requests when analysing the workbook, and that clearing removes the pupil profile.

## Deploy on GitHub Pages

Source: https://github.com/swhortonbsak/bsak-insights

Commit and push source changes to `main`, then run `npm run deploy`. The deployment script publishes only `dist/` to the root of the `gh-pages` branch. GitHub Pages deploys that branch automatically. The `.nojekyll` file enables static hosting. No ChatGPT hosting is used for this deployment.

Branding reference and crest: https://www.britishschool.sch.ae/
