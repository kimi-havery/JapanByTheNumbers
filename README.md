[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/kimi-havery/JapanByTheNumbers/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/kimi-havery/JapanByTheNumbers/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

# Japan by the Numbers

An independent national statistics site for Japan, built for the make.fun bounty
"Make the best national statistics site" (opened 26 November 2026, 14:39 JST).

## What it is

A single-page, fully static site that works offline: no build step, no network
requests, no outside fonts, images or libraries. Charts are hand-drawn SVG;
all data is embedded in `app/data.js`. It opens directly from its own files in
desktop Chrome and on a phone.

- **Overview** — eight headline indicators, each with its source.
- **Population** — census population 1970–2025 (line chart) and the 2025 census facts.
- **Age structure** — 2025 age-group shares, fertility, life expectancy, median age.
- **Prefectures** — all 47 prefectures from the 2025 census (preliminary counts):
  searchable by English or Japanese name, filterable by region, sortable by
  population, change, density or 65+ share, with a full-number / millions toggle,
  plus a top-10 bar chart.
- **Economy** — nominal GDP 2019–2025 (bar chart, ¥ trillion or 2019 = 100 index).
- **Labour & prices** — unemployment and CPI inflation 2015–2025 (toggle: both,
  unemployment only, inflation only).
- **Trade** — 2024 goods trade, largest partners, top export/import categories.
- **Sources & methods** — every figure traced to its source, with notes on
  preliminary census counts, the 2020 GDP benchmark revision, and derived figures.

## Design

Wafuu editorial / newspaper style (redesigned 26 November 2026): shu-iro
vermilion (#D9381E), ai-iro indigo (#1F3864), washi paper and sumi ink;
newspaper masthead with a vermilion hanko seal and the Japanese subtitle
「日本数字年鉴」; kanji section numerals （一、二、三……） with vertical
Japanese side labels; Mincho serif display type (Noto Serif CJK JP, system
fonts only, no webfonts). Data and controls are unchanged from the first
build — only the visual layer was restyled.

## Run it locally

```sh
node serve.ts            # serves app/ on http://localhost:8080
```

Or open `app/index.html` directly in a browser — it works from `file://` too.

## Hand in (what main.ts does)

`main.ts` is the entry program required by the bounty: it copies `app/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR` outside the grader) and
writes `/output/dossier.json` with `buildDossier` from the vendored
`vendor/makefun-frontend.ts` (the kit's copy, unchanged).

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Data sources and dates

- Statistics Bureau of Japan, 2025 Population Census, preliminary counts
  (1 Oct 2025, released 29 May 2026) — national and prefecture populations.
- Statistics Bureau of Japan, Population Census 1970–2020 and Population Estimates.
- Cabinet Office, National Accounts (2020 benchmark year) — nominal GDP 2019–2025.
- Cabinet Office, International Comparison of GDP; IMF World Economic Outlook (Apr 2026).
- Ministry of Health, Labour and Welfare — fertility, life expectancy, vital rates.
- World Bank, World Development Indicators — unemployment and CPI inflation series.
- Statistics Bureau of Japan — Labour Force Survey, Consumer Price Index.
- Ministry of Finance customs statistics via JETRO — trade 2024.
- IMF — government debt 213.6% of GDP (2024).
- Bank of Japan — policy rate 1.25% (October 2026).
- National Institute of Population and Social Security Research — 2060 projection.
- Geospatial Information Authority of Japan — land area.

Full detail, including the notes on preliminary vs final census counts and the
GDP benchmark revision, is in the site's Sources & methods section.

## Files

```
main.ts                  entry program (copies app/ + screenshots/, writes dossier.json)
serve.ts                 tiny local static server for app/
vendor/makefun-frontend.ts   kit library, unchanged
app/index.html           the site
app/style.css            wafuu editorial design, system fonts only
app/data.js              all figures, with source notes
app/app.js               rendering, charts, and every control
screenshots/            real renders of the site (see shots.json)
LICENSE                  MIT
```

## Screenshots

Taken with headless Chromium from the local server; see `shots.json` for the
exact view and viewport of each shot.

1. `1-overview.png` — overview, desktop 1280×800
2. `2-prefectures.png` — prefectures section, desktop 1280×800
3. `3-economy.png` — economy section, desktop 1280×800
4. `4-phone.png` — overview on a phone, 390×844

## Licence

MIT — see `LICENSE`.
