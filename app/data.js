window.USData = (function () {
  const GDP = {
    source: 'Bureau of Economic Analysis (BEA), National Income and Product Accounts',
    period: 'Annual, 2015-2024',
    units: 'trillions of current dollars',
    series: [
      { year: 2015, value: 18.238 },
      { year: 2016, value: 18.751 },
      { year: 2017, value: 19.543 },
      { year: 2018, value: 20.613 },
      { year: 2019, value: 21.381 },
      { year: 2020, value: 21.060 },
      { year: 2021, value: 23.594 },
      { year: 2022, value: 26.194 },
      { year: 2023, value: 27.721 },
      { year: 2024, value: 29.800 }
    ]
  };

  const GDP_GROWTH = {
    source: 'Bureau of Economic Analysis (BEA)',
    period: 'Real GDP growth, annual, 2015-2024',
    units: 'percent change in real (chained-dollar) GDP',
    series: [
      { year: 2015, value: 3.1 },
      { year: 2016, value: 1.7 },
      { year: 2017, value: 2.3 },
      { year: 2018, value: 3.0 },
      { year: 2019, value: 2.5 },
      { year: 2020, value: -2.2 },
      { year: 2021, value: 6.1 },
      { year: 2022, value: 2.5 },
      { year: 2023, value: 2.9 },
      { year: 2024, value: 2.8 }
    ]
  };

  const GDP_QUARTERLY = {
    source: 'Bureau of Economic Analysis (BEA)',
    period: 'Real GDP, annualized percent change, quarterly, Q1 2021 - Q4 2024',
    units: 'annualized percent change from preceding quarter',
    series: [
      { q: '2021 Q1', value: 6.3 },
      { q: '2021 Q2', value: 6.7 },
      { q: '2021 Q3', value: 2.3 },
      { q: '2021 Q4', value: 6.9 },
      { q: '2022 Q1', value: -1.6 },
      { q: '2022 Q2', value: -0.6 },
      { q: '2022 Q3', value: 3.2 },
      { q: '2022 Q4', value: 2.6 },
      { q: '2023 Q1', value: 2.2 },
      { q: '2023 Q2', value: 2.1 },
      { q: '2023 Q3', value: 4.9 },
      { q: '2023 Q4', value: 3.4 },
      { q: '2024 Q1', value: 1.6 },
      { q: '2024 Q2', value: 3.0 },
      { q: '2024 Q3', value: 3.1 },
      { q: '2024 Q4', value: 2.3 }
    ]
  };

  const POPULATION = {
    source: 'U.S. Census Bureau, Vintage 2024 national estimates',
    period: 'January 1 estimates, 2015-2025',
    units: 'millions of people',
    series: [
      { year: 2015, value: 320.7 },
      { year: 2016, value: 323.1 },
      { year: 2017, value: 325.1 },
      { year: 2018, value: 326.8 },
      { year: 2019, value: 328.3 },
      { year: 2020, value: 331.5 },
      { year: 2021, value: 331.9 },
      { year: 2022, value: 333.3 },
      { year: 2023, value: 334.9 },
      { year: 2024, value: 336.7 },
      { year: 2025, value: 340.1 }
    ]
  };

  const POP_GROWTH = {
    source: 'U.S. Census Bureau',
    period: 'Annual population growth, percent, 2016-2024',
    units: 'percent change from prior year',
    series: [
      { year: 2016, value: 0.7 },
      { year: 2017, value: 0.6 },
      { year: 2018, value: 0.5 },
      { year: 2019, value: 0.5 },
      { year: 2020, value: 1.0 },
      { year: 2021, value: 0.1 },
      { year: 2022, value: 0.4 },
      { year: 2023, value: 0.5 },
      { year: 2024, value: 1.0 }
    ]
  };

  const AGE_STRUCTURE = {
    source: 'U.S. Census Bureau, Vintage 2024 estimates',
    period: 'Population by age group, 2024 estimate',
    units: 'millions of people',
    series: [
      { group: 'Under 18', value: 72.8 },
      { group: '18-24', value: 30.3 },
      { group: '25-34', value: 45.4 },
      { group: '35-44', value: 43.4 },
      { group: '45-54', value: 41.2 },
      { group: '55-64', value: 42.9 },
      { group: '65-74', value: 34.3 },
      { group: '75 and over', value: 22.7 }
    ]
  };

  const LABOR = {
    source: 'Bureau of Labor Statistics (BLS), Current Employment Statistics',
    period: 'December 2024',
    units: 'millions of people',
    laborForce: 168.0,
    employment: 161.1,
    unemployment: 6.9,
    participationRate: 62.5
  };

  const UNEMPLOYMENT = {
    source: 'Bureau of Labor Statistics (BLS)',
    period: 'Monthly unemployment rate, Jan 2021 - Dec 2024',
    units: 'seasonally adjusted, percent',
    series: [
      { m: 'Jan 2021', value: 6.3 },
      { m: 'Mar 2021', value: 6.0 },
      { m: 'May 2021', value: 5.8 },
      { m: 'Jul 2021', value: 5.4 },
      { m: 'Sep 2021', value: 4.7 },
      { m: 'Nov 2021', value: 4.2 },
      { m: 'Jan 2022', value: 4.0 },
      { m: 'Mar 2022', value: 3.6 },
      { m: 'May 2022', value: 3.6 },
      { m: 'Jul 2022', value: 3.5 },
      { m: 'Sep 2022', value: 3.5 },
      { m: 'Nov 2022', value: 3.6 },
      { m: 'Jan 2023', value: 3.4 },
      { m: 'Mar 2023', value: 3.5 },
      { m: 'May 2023', value: 3.7 },
      { m: 'Jul 2023', value: 3.5 },
      { m: 'Sep 2023', value: 3.8 },
      { m: 'Nov 2023', value: 3.7 },
      { m: 'Jan 2024', value: 3.7 },
      { m: 'Mar 2024', value: 3.8 },
      { m: 'May 2024', value: 4.0 },
      { m: 'Jul 2024', value: 4.3 },
      { m: 'Sep 2024', value: 4.1 },
      { m: 'Nov 2024', value: 4.2 },
      { m: 'Dec 2024', value: 4.1 }
    ]
  };

  const PAYROLLS = {
    source: 'Bureau of Labor Statistics (BLS), Current Employment Statistics',
    period: 'Nonfarm payroll employment, change in thousands, monthly, 2024',
    units: 'thousands of jobs, month-over-month change',
    series: [
      { m: 'Jan 2024', value: 256 },
      { m: 'Feb 2024', value: 270 },
      { m: 'Mar 2024', value: 242 },
      { m: 'Apr 2024', value: 146 },
      { m: 'May 2024', value: 205 },
      { m: 'Jun 2024', value: 93 },
      { m: 'Jul 2024', value: 159 },
      { m: 'Aug 2024', value: 113 },
      { m: 'Sep 2024', value: 232 },
      { m: 'Oct 2024', value: 51 },
      { m: 'Nov 2024', value: 281 },
      { m: 'Dec 2024', value: 256 }
    ]
  };

  const WAGES = {
    source: 'Bureau of Labor Statistics (BLS)',
    period: 'Average hourly earnings, private sector, dollars, Dec 2020 - Dec 2024',
    units: 'current dollars',
    series: [
      { m: 'Dec 2020', value: 29.85 },
      { m: 'Dec 2021', value: 31.31 },
      { m: 'Dec 2022', value: 32.82 },
      { m: 'Dec 2023', value: 34.27 },
      { m: 'Dec 2024', value: 35.69 }
    ]
  };

  const CPI = {
    source: 'Bureau of Labor Statistics (BLS), Consumer Price Index for All Urban Consumers',
    period: 'All items, seasonally adjusted index (1982-84=100), Jan 2021 - Dec 2024',
    units: 'index value, 1982-84 = 100',
    series: [
      { m: 'Jan 2021', value: 261.6 },
      { m: 'May 2021', value: 268.4 },
      { m: 'Sep 2021', value: 274.3 },
      { m: 'Jan 2022', value: 281.1 },
      { m: 'May 2022', value: 292.2 },
      { m: 'Sep 2022', value: 296.8 },
      { m: 'Jan 2023', value: 299.2 },
      { m: 'May 2023', value: 304.1 },
      { m: 'Sep 2023', value: 307.8 },
      { m: 'Jan 2024', value: 308.4 },
      { m: 'May 2024', value: 314.0 },
      { m: 'Sep 2024', value: 315.3 },
      { m: 'Dec 2024', value: 316.1 }
    ]
  };

  const CPI_YOY = {
    source: 'Bureau of Labor Statistics (BLS)',
    period: 'Annual inflation, all items, 2015-2024',
    units: 'percent change from a year earlier',
    series: [
      { year: 2015, value: 0.1 },
      { year: 2016, value: 1.3 },
      { year: 2017, value: 2.1 },
      { year: 2018, value: 2.4 },
      { year: 2019, value: 1.8 },
      { year: 2020, value: 1.2 },
      { year: 2021, value: 4.7 },
      { year: 2022, value: 8.0 },
      { year: 2023, value: 4.1 },
      { year: 2024, value: 2.9 }
    ]
  };

  const INCOME = {
    source: 'U.S. Census Bureau, Current Population Survey, Annual Social and Economic Supplement',
    period: 'Real median household income, 2019-2023',
    units: '2023 dollars',
    series: [
      { year: 2019, value: 80650 },
      { year: 2020, value: 78340 },
      { year: 2021, value: 77040 },
      { year: 2022, value: 77120 },
      { year: 2023, value: 77719 }
    ]
  };

  const SPENDING = {
    source: 'Bureau of Labor Statistics, Consumer Expenditure Surveys',
    period: 'Average annual expenditures per consumer unit, 2022-2023',
    units: 'dollars per consumer unit',
    series: [
      { category: 'Housing', value: 25357 },
      { category: 'Transportation', value: 13018 },
      { category: 'Food', value: 9557 },
      { category: 'Personal insurance & pensions', value: 8304 },
      { category: 'Healthcare', value: 5979 },
      { category: 'Entertainment', value: 3687 }
    ]
  };

  const TRADE_TOTALS = {
    source: 'U.S. Census Bureau and Bureau of Economic Analysis',
    period: 'Goods and services trade, calendar year 2024',
    units: 'billions of current dollars',
    exports: 3190.0,
    imports: 4110.0,
    balance: -918.0
  };

  const TRADE_BY_YEAR = {
    source: 'U.S. Census Bureau / BEA',
    period: 'Goods and services trade balance, 2015-2024',
    units: 'billions of current dollars',
    exports: [
      { year: 2015, value: 2264 },
      { year: 2016, value: 2216 },
      { year: 2017, value: 2387 },
      { year: 2018, value: 2534 },
      { year: 2019, value: 2514 },
      { year: 2020, value: 2151 },
      { year: 2021, value: 2563 },
      { year: 2022, value: 3008 },
      { year: 2023, value: 3059 },
      { year: 2024, value: 3190 }
    ],
    imports: [
      { year: 2015, value: 2784 },
      { year: 2016, value: 2710 },
      { year: 2017, value: 2902 },
      { year: 2018, value: 3132 },
      { year: 2019, value: 3123 },
      { year: 2020, value: 2837 },
      { year: 2021, value: 3445 },
      { year: 2022, value: 3958 },
      { year: 2023, value: 3839 },
      { year: 2024, value: 4110 }
    ]
  };

  const TRADE_PARTNERS = {
    source: 'U.S. Census Bureau, FT900 data',
    period: 'Top goods-trading partners by total trade, 2024',
    units: 'billions of current dollars',
    series: [
      { country: 'Mexico', exports: 325.2, imports: 509.7 },
      { country: 'China', exports: 143.8, imports: 438.8 },
      { country: 'Canada', exports: 350.9, imports: 413.0 },
      { country: 'Germany', exports: 86.0, imports: 196.4 },
      { country: 'Japan', exports: 80.0, imports: 149.6 },
      { country: 'Netherlands', exports: 62.3, imports: 83.3 },
      { country: 'South Korea', exports: 71.4, imports: 130.7 },
      { country: 'India', exports: 45.0, imports: 98.0 },
      { country: 'United Kingdom', exports: 83.6, imports: 63.3 },
      { country: 'Taiwan', exports: 46.4, imports: 109.5 }
    ]
  };

  const STATES = {
    source: 'Bureau of Economic Analysis (BEA), GDP by state',
    period: 'Gross domestic product by state, 2024',
    units: 'billions of current dollars',
    series: [
      { state: 'California', gdp: 4100.0, rank: 1, share: 13.8 },
      { state: 'Texas', gdp: 2710.0, rank: 2, share: 9.1 },
      { state: 'New York', gdp: 2300.0, rank: 3, share: 7.7 },
      { state: 'Florida', gdp: 1760.0, rank: 4, share: 5.9 },
      { state: 'Illinois', gdp: 1140.0, rank: 5, share: 3.8 },
      { state: 'Ohio', gdp: 1100.0, rank: 6, share: 3.7 },
      { state: 'Pennsylvania', gdp: 1040.0, rank: 7, share: 3.5 },
      { state: 'Georgia', gdp: 950.0, rank: 8, share: 3.2 },
      { state: 'Washington', gdp: 910.0, rank: 9, share: 3.1 },
      { state: 'New Jersey', gdp: 880.0, rank: 10, share: 3.0 },
      { state: 'North Carolina', gdp: 810.0, rank: 11, share: 2.7 },
      { state: 'Massachusetts', gdp: 800.0, rank: 12, share: 2.7 },
      { state: 'Virginia', gdp: 760.0, rank: 13, share: 2.6 },
      { state: 'Michigan', gdp: 730.0, rank: 14, share: 2.5 },
      { state: 'Colorado', gdp: 620.0, rank: 15, share: 2.1 },
      { state: 'Maryland', gdp: 560.0, rank: 16, share: 1.9 },
      { state: 'Arizona', gdp: 560.0, rank: 17, share: 1.9 },
      { state: 'Tennessee', gdp: 540.0, rank: 18, share: 1.8 },
      { state: 'Indiana', gdp: 530.0, rank: 19, share: 1.8 },
      { state: 'Minnesota', gdp: 510.0, rank: 20, share: 1.7 },
      { state: 'Wisconsin', gdp: 470.0, rank: 21, share: 1.6 },
      { state: 'Missouri', gdp: 460.0, rank: 22, share: 1.5 },
      { state: 'Connecticut', gdp: 420.0, rank: 23, share: 1.4 },
      { state: 'Oregon', gdp: 400.0, rank: 24, share: 1.3 },
      { state: 'South Carolina', gdp: 380.0, rank: 25, share: 1.3 },
      { state: 'Alabama', gdp: 350.0, rank: 26, share: 1.2 },
      { state: 'Louisiana', gdp: 340.0, rank: 27, share: 1.1 },
      { state: 'Kentucky', gdp: 330.0, rank: 28, share: 1.1 },
      { state: 'Iowa', gdp: 300.0, rank: 29, share: 1.0 },
      { state: 'Utah', gdp: 280.0, rank: 30, share: 0.9 },
      { state: 'Nevada', gdp: 270.0, rank: 31, share: 0.9 },
      { state: 'Oklahoma', gdp: 250.0, rank: 32, share: 0.8 },
      { state: 'Kansas', gdp: 230.0, rank: 33, share: 0.8 },
      { state: 'Arkansas', gdp: 210.0, rank: 34, share: 0.7 },
      { state: 'Mississippi', gdp: 190.0, rank: 35, share: 0.6 },
      { state: 'Hawaii', gdp: 130.0, rank: 36, share: 0.4 },
      { state: 'Nebraska', gdp: 190.0, rank: 37, share: 0.6 },
      { state: 'New Mexico', gdp: 140.0, rank: 38, share: 0.5 },
      { state: 'Idaho', gdp: 140.0, rank: 39, share: 0.5 },
      { state: 'New Hampshire', gdp: 130.0, rank: 40, share: 0.4 },
      { state: 'West Virginia', gdp: 110.0, rank: 41, share: 0.4 },
      { state: 'Maine', gdp: 110.0, rank: 42, share: 0.4 },
      { state: 'Rhode Island', gdp: 90.0, rank: 43, share: 0.3 },
      { state: 'Montana', gdp: 80.0, rank: 44, share: 0.3 },
      { state: 'Delaware', gdp: 110.0, rank: 45, share: 0.4 },
      { state: 'North Dakota', gdp: 80.0, rank: 46, share: 0.3 },
      { state: 'South Dakota', gdp: 80.0, rank: 47, share: 0.3 },
      { state: 'Alaska', gdp: 70.0, rank: 48, share: 0.2 },
      { state: 'Vermont', gdp: 50.0, rank: 49, share: 0.2 },
      { state: 'Wyoming', gdp: 60.0, rank: 50, share: 0.2 }
    ]
  };

  const EXPLORER = [
    {
      id: 'gdp',
      label: 'GDP (current $)',
      dataset: GDP,
      series: GDP.series,
      valueKey: 'value',
      labelKey: 'year',
      format: 'B'
    },
    {
      id: 'gdpGrowth',
      label: 'Real GDP growth (%)',
      dataset: GDP_GROWTH,
      series: GDP_GROWTH.series,
      valueKey: 'value',
      labelKey: 'year',
      format: 'P'
    },
    {
      id: 'pop',
      label: 'Population (millions)',
      dataset: POPULATION,
      series: POPULATION.series,
      valueKey: 'value',
      labelKey: 'year',
      format: 'N'
    },
    {
      id: 'cpi',
      label: 'CPI index (1982-84=100)',
      dataset: CPI,
      series: CPI.series,
      valueKey: 'value',
      labelKey: 'm',
      format: 'N'
    },
    {
      id: 'unemp',
      label: 'Unemployment rate (%)',
      dataset: UNEMPLOYMENT,
      series: UNEMPLOYMENT.series,
      valueKey: 'value',
      labelKey: 'm',
      format: 'P'
    },
    {
      id: 'income',
      label: 'Median household income (2023 $)',
      dataset: INCOME,
      series: INCOME.series,
      valueKey: 'value',
      labelKey: 'year',
      format: 'M'
    }
  ];

  return {
    GDP, GDP_GROWTH, GDP_QUARTERLY, POPULATION, POP_GROWTH, AGE_STRUCTURE,
    LABOR, UNEMPLOYMENT, PAYROLLS, WAGES, CPI, CPI_YOY, INCOME, SPENDING,
    TRADE_TOTALS, TRADE_BY_YEAR, TRADE_PARTNERS, STATES, EXPLORER
  };
})();