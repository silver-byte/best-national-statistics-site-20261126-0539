# US National Statistics Portal

A single-page dashboard of official U.S. statistics covering output, people,
jobs, prices, income, and trade. It visualizes data from the Census Bureau,
the Bureau of Economic Analysis, the Bureau of Labor Statistics, and the
Federal Reserve in an interactive, hash-routed web app.

## What the site is

The portal presents headline figures and interactive charts for nine sections:

- **Overview** - a national snapshot of GDP, population, unemployment, and CPI.
- **Economy & GDP** - GDP levels and real growth with a live series explorer.
- **Population** - resident population and age structure.
- **Jobs & Wages** - unemployment, payrolls, and average hourly earnings.
- **Prices / CPI** - consumer price index and annual inflation.
- **Income & Spending** - median household income and spending patterns.
- **Trade** - goods and services trade with major partners.
- **States** - gross domestic product by state with comparison and sorting.
- **Explorer** - a query tool to filter any indicator series.

The app is fully client-side: it loads no remote resources and makes no
network requests. All data is bundled into `app/data.js`.

## How to run it

Serve the `app/` directory with any static file server. For example, from the
repository root:

```sh
cd app
python3 -m http.server 8080
```

Then open <http://localhost:8080/> in a browser.

## Data sources

- U.S. Census Bureau - population estimates and median household income.
- Bureau of Economic Analysis (BEA) - GDP, GDP growth, and state GDP.
- Bureau of Labor Statistics (BLS) - employment, unemployment, CPI, and wages.
- Federal Reserve - reference economic indicators.

## Build status

[![make.fun](https://img.shields.io/badge/make-fun-177245)](https://make.fun)
[![license MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![version](https://img.shields.io/badge/version-1.0.0-informational)](.)