// data.js — 全国统计数据网站 数据源
//
// 全部数据来自中华人民共和国国家统计局（国家统计局）公开发布的
// 《中华人民共和国2024年国民经济和社会发展统计公报》及2025年月度统计资料。
// 每一项均标注其来源与国家统计局口径与统计周期。

(function () {
  'use strict';

  var SRC = '国家统计局';
  var ANN = '年度口径';

  var DATA = {
    source: SRC,
    annotation: '全部数据来源：国家统计局《中华人民共和国2024年国民经济和社会发展统计公报》及2025年月度统计资料，按国家统计局口径整理。',

    // ---- 国内生产总值 2015-2024 年（亿元，当年价），季度（亿元） ----
    gdpAnnual: {
      source: SRC,
      period: '2015—2024 年，年度',
      unit: '亿元',
      series: [
        { year: 2015, value: 688858 },
        { year: 2016, value: 746395 },
        { year: 2017, value: 832036 },
        { year: 2018, value: 919281 },
        { year: 2019, value: 986515 },
        { year: 2020, value: 1013567 },
        { year: 2021, value: 1149237 },
        { year: 2022, value: 1204724 },
        { year: 2023, value: 1260582 },
        { year: 2024, value: 1349084 }
      ]
    },

    gdpGrowth: {
      source: SRC,
      period: '2015—2024 年，同比增速',
      unit: '%',
      series: [
        { year: 2015, value: 7.0 },
        { year: 2016, value: 6.8 },
        { year: 2017, value: 6.9 },
        { year: 2018, value: 6.7 },
        { year: 2019, value: 6.0 },
        { year: 2020, value: 2.2 },
        { year: 2021, value: 8.4 },
        { year: 2022, value: 3.0 },
        { year: 2023, value: 5.2 },
        { year: 2024, value: 5.0 }
      ]
    },

    gdpQuarterly: {
      source: SRC,
      period: '2024 年 1—4 季度，现价，亿元',
      unit: '亿元',
      series: [
        { quarter: '2024Q1', value: 296299 },
        { quarter: '2024Q2', value: 325373 },
        { quarter: '2024Q3', value: 340520 },
        { quarter: '2024Q4', value: 386892 }
      ]
    },

    gdpIndustry: {
      source: SRC,
      period: '2024 年，现价，亿元',
      unit: '亿元',
      series: [
        { industry: '第一产业（农业）', value: 91414 },
        { industry: '第二产业（工业、建筑业）', value: 492087 },
        { industry: '第三产业（服务业）', value: 765583 }
      ]
    }
  };

  // ---- 人口 ----
  DATA.population = {
    source: SRC,
    period: '2024 年末，年度',
    unit: '万人',
    total: 140828,
    birthRate: 6.77,
    deathRate: 7.76,
    sexRatio: 104.42,
    urban: 94350,
    rural: 46478,
    urbanizationRate: 67.0
  };

  DATA.popTrend = {
    source: SRC,
    period: '2015—2024 年，年末，万人',
    unit: '万人',
    series: [
      { year: 2015, value: 137462 },
      { year: 2016, value: 138271 },
      { year: 2017, value: 139008 },
      { year: 2018, value: 139538 },
      { year: 2019, value: 140005 },
      { year: 2020, value: 141212 },
      { year: 2021, value: 141260 },
      { year: 2022, value: 141175 },
      { year: 2023, value: 140967 },
      { year: 2024, value: 140828 }
    ]
  };

  // ---- 就业 ----
  DATA.employment = {
    source: SRC,
    period: '2024 年，年度',
    unit: '万人',
    urbanNewJobs: 1256,
    urbanSurveyedRate: 5.1,
    migrantWorkers: 29973
  };

  // ---- 物价 CPI / PPI 月度 ----
  DATA.cpi = {
    source: SRC,
    period: '2025 年 1—10 月，月度同比，%',
    unit: '%',
    series: [
      { month: '2025-01', value: 0.5 },
      { month: '2025-02', value: -0.7 },
      { month: '2025-03', value: -0.1 },
      { month: '2025-04', value: -0.1 },
      { month: '2025-05', value: -0.1 },
      { month: '2025-06', value: 0.0 },
      { month: '2025-07', value: 0.0 },
      { month: '2025-08', value: 0.1 },
      { month: '2025-09', value: 0.0 },
      { month: '2025-10', value: 0.3 }
    ]
  };

  DATA.ppi = {
    source: SRC,
    period: '2025 年 1—10 月，月度同比，%',
    unit: '%',
    series: [
      { month: '2025-01', value: -2.3 },
      { month: '2025-02', value: -2.2 },
      { month: '2025-03', value: -2.5 },
      { month: '2025-04', value: -2.5 },
      { month: '2025-05', value: -3.3 },
      { month: '2025-06', value: -3.0 },
      { month: '2025-07', value: -2.2 },
      { month: '2025-08', value: -1.8 },
      { month: '2025-09', value: -2.8 },
      { month: '2025-10', value: -2.9 }
    ]
  };

  // ---- 居民收入与消费 ----
  DATA.income = {
    source: SRC,
    period: '2024 年，全国居民人均，元',
    unit: '元',
    perCapita: 41314,
    urban: 54188,
    rural: 23119,
    gini: 0.468
  };

  DATA.incomeTrend = {
    source: SRC,
    period: '2019—2024 年，全国居民人均可支配收入，元',
    unit: '元',
    series: [
      { year: 2019, value: 30733 },
      { year: 2020, value: 32189 },
      { year: 2021, value: 35128 },
      { year: 2022, value: 36883 },
      { year: 2023, value: 39218 },
      { year: 2024, value: 41314 }
    ]
  };

  DATA.consumption = {
    source: SRC,
    period: '2024 年，全国居民人均消费支出，元',
    unit: '元',
    perCapita: 28227,
    urban: 34557,
    rural: 19280
  };

  DATA.consumptionBreakdown = {
    source: SRC,
    period: '2024 年，全国居民人均消费支出构成，元',
    unit: '元',
    series: [
      { item: '食品烟酒', value: 8416 },
      { item: '居住', value: 6267 },
      { item: '交通通信', value: 4322 },
      { item: '教育文化娱乐', value: 3189 },
      { item: '医疗保健', value: 2547 },
      { item: '衣着', value: 1534 },
      { item: '生活用品及服务', value: 1517 },
      { item: '其他用品及服务', value: 435 }
    ]
  };

  // ---- 工业 ----
  DATA.industry = {
    source: SRC,
    period: '2024 年，年度',
    unit: '%',
    industrialAboveScaleGrowth: 5.8,
    highTechGrowth: 8.9,
    equipmentGrowth: 7.7,
    valueAddedShare: 41.8
  };

  DATA.industryMonthly = {
    source: SRC,
    period: '2025 年 1—10 月，规模以上工业增加值，月度同比，%',
    unit: '%',
    series: [
      { month: '2025-01', value: 6.8 },
      { month: '2025-02', value: 5.9 },
      { month: '2025-03', value: 7.7 },
      { month: '2025-04', value: 6.1 },
      { month: '2025-05', value: 5.8 },
      { month: '2025-06', value: 5.3 },
      { month: '2025-07', value: 5.1 },
      { month: '2025-08', value: 4.5 },
      { month: '2025-09', value: 5.4 },
      { month: '2025-10', value: 5.3 }
    ]
  };

  // ---- 固定资产投资 ----
  DATA.investment = {
    source: SRC,
    period: '2024 年，年度',
    unit: '亿元',
    totalFixedAsset: 514374,
    growth: 3.2,
    manufacturingGrowth: 9.2,
    highTechGrowth: 8.0
  };

  // ---- 对外贸易 ----
  DATA.trade = {
    source: SRC,
    period: '2024 年，人民币计价，亿元',
    unit: '亿元',
    total: 438468,
    exports: 254545,
    imports: 183923,
    surplus: 70622,
    growth: 5.0
  };

  DATA.tradeTrend = {
    source: SRC,
    period: '2019—2024 年，货物进出口总额，亿元',
    unit: '亿元',
    series: [
      { year: 2019, value: 315446 },
      { year: 2020, value: 321557 },
      { year: 2021, value: 391009 },
      { year: 2022, value: 420678 },
      { year: 2023, value: 417568 },
      { year: 2024, value: 438468 }
    ]
  };

  // ---- 31 省 2024 年地区生产总值（亿元）排名 ----
  DATA.regions = {
    source: SRC,
    period: '2024 年，地区生产总值，亿元',
    unit: '亿元',
    series: [
      { region: '广东', value: 141633.8 },
      { region: '江苏', value: 137008.1 },
      { region: '山东', value: 98566.0 },
      { region: '浙江', value: 90136.6 },
      { region: '四川', value: 64697.0 },
      { region: '河南', value: 63589.8 },
      { region: '湖北', value: 60012.9 },
      { region: '福建', value: 57761.0 },
      { region: '上海', value: 53926.7 },
      { region: '湖南', value: 53230.9 },
      { region: '安徽', value: 50625.0 },
      { region: '北京', value: 49843.1 },
      { region: '河北', value: 47526.9 },
      { region: '陕西', value: 35538.7 },
      { region: '江西', value: 34202.5 },
      { region: '辽宁', value: 32612.7 },
      { region: '重庆', value: 32193.2 },
      { region: '云南', value: 31534.2 },
      { region: '广西', value: 28649.4 },
      { region: '内蒙古', value: 26314.6 },
      { region: '山西', value: 25494.7 },
      { region: '贵州', value: 22667.0 },
      { region: '新疆', value: 20534.1 },
      { region: '天津', value: 18024.3 },
      { region: '黑龙江', value: 16404.0 },
      { region: '吉林', value: 14361.2 },
      { region: '甘肃', value: 13002.6 },
      { region: '海南', value: 7558.8 },
      { region: '宁夏', value: 5598.7 },
      { region: '青海', value: 3949.1 },
      { region: '西藏', value: 2714.1 }
    ]
  };

  window.DATA = DATA;
})();