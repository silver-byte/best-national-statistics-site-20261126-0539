// views.js — 全国统计数据网站 视图渲染
//
// 暴露 window.VIEWS，为每个路由提供一个 render 函数，返回 HTML 字符串：
//   VIEWS.home()      #/           总览（Dashboard）
//   VIEWS.gdp()       #/gdp        国内生产总值
//   VIEWS.population()#/population 人口
//   VIEWS.employment()#/employment 就业与工资
//   VIEWS.prices()    #/prices     物价
//   VIEWS.income()    #/income     收入与消费
//   VIEWS.industry()  #/industry   工业与投资
//   VIEWS.trade()     #/trade      对外贸易
//   VIEWS.regions()   #/regions    地区数据
//   VIEWS.explorer()  #/explorer   数据浏览器
//
// 页面控件（年份切换、指标下拉、图表类型切换、可排序表格、指标搜索、
// 地区对比复选、浏览器按年交互查询）通过 document 上的事件委托实现，
// 见文件末尾 VIEWS._bind()。图表由 charts.js 的 CHART.* 生成 SVG。

(function () {
  'use strict';

  var D = window.DATA;
  var C = window.CHART;
  var SRC = D.source; // 国家统计局

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function num(v, d) {
    d = (d == null ? 0 : d);
    return Number(v).toLocaleString('zh-CN', { maximumFractionDigits: d });
  }

  // 卡片：headline 关键指标
  function kcard(label, value, unit, note) {
    return '<div class="card"><div class="k-label">' + esc(label) + '</div>' +
      '<div class="k-value">' + esc(value) + (unit ? '<span class="k-unit">' + esc(unit) + '</span>' : '') +
      '</div>' + (note ? '<div class="k-note">' + esc(note) + '</div>' : '') + '</div>';
  }

  function lede(text) {
    return '<p class="lede">' + text + '</p>';
  }

  function h2(text) {
    return '<h2>' + esc(text) + '</h2>';
  }

  function srcNote(obj) {
    return '<p class="src-note">数据来源：<code>' + esc(obj.source || SRC) + '</code> · ' +
      '统计周期：' + esc(obj.period || '—') +
      (obj.unit ? ' · 单位：' + esc(obj.unit) : '') + '</p>';
  }

  function panel(title, desc, body, note) {
    return '<section class="panel"><h3>' + esc(title) + '</h3>' +
      (desc ? '<p class="panel-desc">' + esc(desc) + '</p>' : '') +
      '<div class="chart-wrap">' + body + '</div>' + (note || '') + '</section>';
  }

  // 通用可排序数据表。columns: [{k, label, numeric}]
  function dataTable(columns, rows, opts) {
    opts = opts || {};
    var saved = VIEWS._state[(opts.tableId || '') + 'Sort'];
    var sortKey = (saved && saved.key) || opts.sortKey || columns[0].k;
    var asc = saved ? saved.asc : (opts.asc === false ? false : true);
    var sorted = rows.slice().sort(function (a, b) {
      var va = a[sortKey];
      var vb = b[sortKey];
      if (typeof va === 'number' && typeof vb === 'number') return asc ? va - vb : vb - va;
      return asc ? String(va).localeCompare(String(vb), 'zh') : String(vb).localeCompare(String(va), 'zh');
    });
    var cols = columns.map(function (c) {
      var arrow = '';
      if (c.k === sortKey) arrow = asc ? '▲' : '▼';
      return '<th data-key="' + esc(c.k) + '" data-route="' + esc(opts.tableId || '') +
        '">' + esc(c.label) + '<span class="sort">' + arrow + '</span></th>';
    }).join('');
    var body = sorted.map(function (r) {
      return '<tr>' + columns.map(function (c) {
        var v = r[c.k];
        var t = (typeof v === 'number') ? num(v, c.d) : esc(v == null ? '' : v);
        var cls = (c.k === 'hl') ? ' class="hl"' : '';
        return '<td' + cls + '>' + t + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<div class="table-wrap" data-sortable="' + esc(opts.tableId || '') +
      '" data-sortkey="' + esc(sortKey) + '" data-asc="' + asc + '">' +
      '<table class="data"><thead><tr>' + cols + '</tr></thead><tbody>' + body +
      '</tbody></table></div>';
  }

  // ---------- 控件渲染 ----------
  function chartTypeControl(stateId) {
    var t = stateId || 'chart';
    return '<div class="controls"><span class="btn-group" data-charttype="' + esc(t) + '">' +
      '<button type="button" data-mode="column" class="active">柱状图</button>' +
      '<button type="button" data-mode="line">折线图</button>' +
      '<button type="button" data-mode="table">表格</button>' +
      '</span></div>';
  }

  function yearControl(stateId, years) {
    var opts = years.map(function (y) {
      return '<option value="' + y + '">' + y + ' 年</option>';
    }).join('');
    return '<div class="controls"><label for="' + esc(stateId) + '-year">年份：</label>' +
      '<select id="' + esc(stateId) + '-year" data-yearselect="' + esc(stateId) + '">' + opts + '</select></div>';
  }

  var VIEWS = {};
  VIEWS._state = {};

  // ================================================================
  // #/ 总览 Dashboard
  // ================================================================
  VIEWS.home = function () {
    var d = D;
    var rows = [
      '<div class="grid">',
      kcard('国内生产总值（2024）', num(d.gdpAnnual.series[9].value), '亿元', '全国 GDP，现价'),
      kcard('GDP 同比增速（2024）', d.gdpGrowth.series[9].value, '%', '不变价增速'),
      kcard('年末总人口（2024）', num(d.population.total), '万人', '常住人口'),
      kcard('城镇化率（2024）', d.population.urbanizationRate, '%', '城镇人口比重'),
      kcard('城镇调查失业率（2024）', d.employment.urbanSurveyedRate, '%', '年度均值'),
      kcard('居民人均可支配收入（2024）', num(d.income.perCapita), '元', '全国居民人均'),
      kcard('货物进出口总额（2024）', num(d.trade.total), '亿元', '人民币计价'),
      kcard('城镇新增就业（2024）', num(d.employment.urbanNewJobs), '万人', '城镇新增就业人数'),
      '</div>'
    ].join('');

    var gdpChart = panel('国内生产总值 2015—2024',
      '全国 GDP 现价（亿元）与同比增速（%）',
      '<div class="two-col"><div>' + C.barChart(d.gdpAnnual.series, {
        label: 'GDP 亿元', unit: '亿元', color: '#2f6cc0'
      }) + '</div><div>' + C.lineChart(d.gdpGrowth.series, {
        label: 'GDP 增速 %', unit: '%', color: '#d63a3a'
      }) + '</div></div>', srcNote(d.gdpAnnual) + srcNote(d.gdpGrowth));

    var popTrend = panel('人口总量 2015—2024',
      '年末常住人口（万人）',
      C.lineChart(d.popTrend.series, { label: '人口 万人', unit: '万人', color: '#0a7d4b' }),
      srcNote(d.popTrend));

    var regionsTop = panel('2024 年 GDP 前十省份（亿元）',
      '地区生产总值排名，前 10 位',
      C.barChart(d.regions.series.slice(0, 10), { label: '地区 GDP', unit: '亿元', color: '#b0701f' }),
      srcNote(d.regions));

    return '<h1>全国统计数据总览</h1>' +
      '<p class="page-sub">中华人民共和国国民经济和社会发展核心数据 · 国家统计局公开统计口径</p>' +
      lede('本页汇总全国<b>国内生产总值</b>、<b>人口</b>、<b>就业</b>、<b>物价</b>、<b>收入消费</b>、<b>工业投资</b>、<b>对外贸易</b>与<b>地区经济</b>等 2024 年最新核心指标。全部数据来自 <strong>国家统计局</strong> 公布的《2024 年国民经济和社会发展统计公报》及 2025 年月度统计资料。') +
      rows + gdpChart + popTrend + regionsTop;
  };

  // ================================================================
  // #/gdp 国内生产总值
  // ================================================================
  VIEWS.gdp = function () {
    var d = D;
    var series = d.gdpAnnual.series;
    var sel = series[series.length - 1]; // 2024

    // 图表类型切换状态，由控件/委托管理
    var mode = VIEWS._state.gdpMode || 'column';
    var body = '';
    if (mode === 'table') {
      body = dataTable(
        [{ k: 'year', label: '年份', numeric: false },
         { k: 'value', label: 'GDP（亿元）', numeric: true, d: 0 }],
        series,
        { tableId: 'gdpAnnual' });
    } else if (mode === 'line') {
      body = C.lineChart(series, { label: 'GDP 亿元', unit: '亿元', color: '#2f6cc0' });
    } else {
      body = C.barChart(series, { label: 'GDP 亿元', unit: '亿元', color: '#2f6cc0' });
    }

    var growthMode = VIEWS._state.gdpGrowthMode || 'line';
    var growthBody = '';
    if (growthMode === 'table') {
      growthBody = dataTable(
        [{ k: 'year', label: '年份', numeric: false },
         { k: 'value', label: '同比增速（%）', numeric: true, d: 1 }],
        d.gdpGrowth.series,
        { tableId: 'gdpGrowth' });
    } else if (growthMode === 'column') {
      growthBody = C.barChart(d.gdpGrowth.series, { label: '增速 %', unit: '%', color: '#d63a3a' });
    } else {
      growthBody = C.lineChart(d.gdpGrowth.series, { label: '增速 %', unit: '%', color: '#d63a3a' });
    }

    var industryMode = VIEWS._state.gdpIndustryMode || 'column';
    var industryBody = '';
    if (industryMode === 'table') {
      industryBody = dataTable(
        [{ k: 'industry', label: '产业', numeric: false },
         { k: 'value', label: '增加值（亿元）', numeric: true, d: 0 }],
        d.gdpIndustry.series,
        { tableId: 'gdpIndustry' });
    } else if (industryMode === 'line') {
      industryBody = C.lineChart(d.gdpIndustry.series, { label: '增加值 亿元', unit: '亿元', color: '#7a4bd6' });
    } else {
      industryBody = C.barChart(d.gdpIndustry.series, { label: '增加值 亿元', unit: '亿元', color: '#7a4bd6' });
    }

    var qtrBody = VIEWS._state.gdpQtrMode === 'table'
      ? dataTable([{ k: 'quarter', label: '季度', numeric: false }, { k: 'value', label: 'GDP（亿元）', numeric: true }],
          d.gdpQuarterly.series, { tableId: 'gdpQuarterly' })
      : C.barChart(d.gdpQuarterly.series, { label: '季度 GDP 亿元', unit: '亿元', color: '#1d549e' });

    return '<h1>国内生产总值</h1>' +
      '<p class="page-sub">GDP 总量、增速、产业构成与季度走势 · 国家统计局口径</p>' +
      lede('2024 年全国国内生产总值（GDP）达 <strong>' + num(sel.value) + '</strong> 亿元，按不变价格计算同比增长 <strong>' + d.gdpGrowth.series[9].value + '</strong>%。三次产业中第三产业占比最高，经济结构持续优化。') +
      '<div class="grid">' +
      kcard('GDP（2024）', num(sel.value), '亿元', '现价'),
      kcard('同比增速（2024）', d.gdpGrowth.series[9].value, '%', '不变价'),
      kcard('第一产业（2024）', num(d.gdpIndustry.series[0].value), '亿元', '农业'),
      kcard('第二产业（2024）', num(d.gdpIndustry.series[1].value), '亿元', '工业、建筑业'),
      kcard('第三产业（2024）', num(d.gdpIndustry.series[2].value), '亿元', '服务业'),
      kcard('第四季度 GDP', num(d.gdpQuarterly.series[3].value), '亿元', '2024Q4 现价'),
      '</div>' +
      panel('GDP 总量 2015—2024', '现价，亿元（可切换图表类型）', body, srcNote(d.gdpAnnual) + chartTypeControl('gdp')) +
      panel('GDP 同比增速 2015—2024', '不变价同比，%（可切换图表类型）', growthBody, srcNote(d.gdpGrowth) + chartTypeControl('gdpGrowth')) +
      panel('三次产业结构 2024', '现价增加值（亿元）', industryBody, srcNote(d.gdpIndustry) + chartTypeControl('gdpIndustry')) +
      panel('2024 年分季度 GDP', '现价，亿元', qtrBody, srcNote(d.gdpQuarterly) + chartTypeControl('gdpQtrMode'));
  };

  // ================================================================
  // #/population 人口
  // ================================================================
  VIEWS.population = function () {
    var d = D;
    var p = d.population;
    var mode = VIEWS._state.popMode || 'line';
    var trendBody = mode === 'table'
      ? dataTable([{ k: 'year', label: '年份', numeric: false }, { k: 'value', label: '年末人口（万人）', numeric: true }],
          d.popTrend.series, { tableId: 'popTrend' })
      : C.lineChart(d.popTrend.series, { label: '人口 万人', unit: '万人', color: '#0a7d4b' });

    return '<h1>人口</h1>' +
      '<p class="page-sub">人口总量、结构、城乡分布与趋势 · 国家统计局年度口径</p>' +
      lede('2024 年末全国人口 <strong>' + num(p.total) + '</strong> 万人（含 31 个省、自治区、直辖市和现役军人）。全年出生人口呈下降趋势，自然增长率为负，人口结构进入深度调整阶段。') +
      '<div class="grid">' +
      kcard('年末总人口（2024）', num(p.total), '万人', '常住人口'),
      kcard('出生率（2024）', p.birthRate, '‰', '年出生率'),
      kcard('死亡率（2024）', p.deathRate, '‰', '年死亡率'),
      kcard('性别比（2024）', p.sexRatio, '', '男/女=100'),
      kcard('城镇人口', num(p.urban), '万人', '常住城镇'),
      kcard('乡村人口', num(p.rural), '万人', '常住乡村'),
      kcard('城镇化率', p.urbanizationRate, '%', '城镇人口比重'),
      '</div>' +
      panel('人口总量趋势 2015—2024', '年末常住人口（万人），可切换图表类型', trendBody,
        srcNote(d.popTrend) + chartTypeControl('popMode')) +
      panel('人口结构 2024',
        '城乡人口与性别结构',
        '<div class="two-col"><div class="chart-wrap">' + C.pieChart([
          { name: '城镇人口', value: p.urban },
          { name: '乡村人口', value: p.rural }
        ], { label: '城乡结构', width: 560 }) + '</div><div class="chart-wrap">' +
        C.barChart([
          { name: '男', value: p.sexRatio },
          { name: '女', value: 100 }
        ], { label: '性别比', unit: '男=100', color: '#2f6cc0' }) + '</div></div>',
        srcNote(p));
  };

  // ================================================================
  // #/employment 就业与工资
  // ================================================================
  VIEWS.employment = function () {
    var d = D;
    var e = d.employment;
    return '<h1>就业与工资</h1>' +
      '<p class="page-sub">就业规模、失业率与农民工数据 · 国家统计局口径</p>' +
      lede('2024 年城镇新增就业 <strong>' + num(e.urbanNewJobs) + '</strong> 万人，城镇调查失业率 <strong>' + e.urbanSurveyedRate + '</strong>%。全国农民工总量约 <strong>' + num(e.migrantWorkers) + '</strong> 万人，就业形势总体稳定。') +
      '<div class="grid">' +
      kcard('城镇新增就业（2024）', num(e.urbanNewJobs), '万人', '城镇新增就业'),
      kcard('城镇调查失业率（2024）', e.urbanSurveyedRate, '%', '年度均值'),
      kcard('农民工总量（2024）', num(e.migrantWorkers), '万人', '全国农民工'),
      '</div>' +
      '<section class="panel"><h3>就业核心指标</h3><p class="panel-desc">2024 年度就业数据一览（国家统计局统计公报口径）</p>' +
      dataTable(
        [{ k: 'k', label: '指标', numeric: false }, { k: 'v', label: '数值', numeric: true, d: 0 }],
        [{ k: '城镇新增就业', v: e.urbanNewJobs }, { k: '城镇调查失业率', v: e.urbanSurveyedRate }, { k: '农民工总量', v: e.migrantWorkers }],
        { tableId: 'employment' }) +
      '</section>' +
      panel('2024 就业核心指标对比', '城镇新增就业、失业率与农民工总量',
        C.barChart([
          { name: '城镇新增就业', value: e.urbanNewJobs },
          { name: '调查失业率', value: e.urbanSurveyedRate },
          { name: '农民工总量', value: e.migrantWorkers }
        ], { label: '万人', unit: '万人', color: '#1d549e' }),
        srcNote(e)) +
      srcNote(e);
  };
  // ================================================================
  // #/prices 物价
  // ================================================================
  VIEWS.prices = function () {
    var d = D;
    var cpi = d.cpi;
    var ppi = d.ppi;
    var mode = VIEWS._state.cpiMode || 'line';
    var cpiBody = mode === 'table'
      ? dataTable([{ k: 'month', label: '月份', numeric: false }, { k: 'value', label: 'CPI 同比（%）', numeric: true, d: 1 }],
          cpi.series, { tableId: 'cpi' })
      : C.lineChart(cpi.series, { label: 'CPI 同比 %', unit: '%', color: '#2f6cc0' });
    var ppiMode = VIEWS._state.ppiMode || 'line';
    var ppiBody = ppiMode === 'table'
      ? dataTable([{ k: 'month', label: '月份', numeric: false }, { k: 'value', label: 'PPI 同比（%）', numeric: true, d: 1 }],
          ppi.series, { tableId: 'ppi' })
      : C.lineChart(ppi.series, { label: 'PPI 同比 %', unit: '%', color: '#d63a3a' });

    var avg = cpi.series.reduce(function (s, x) { return s + x.value; }, 0) / cpi.series.length;

    return '<h1>物价</h1>' +
      '<p class="page-sub">居民消费价格指数（CPI）与工业生产者出厂价格指数（PPI）月度同比 · 国家统计局月度口径</p>' +
      lede('2025 年 1—10 月 CPI 平均同比 <strong>' + avg.toFixed(1) + '</strong>%，总体温和；PPI 同比持续为负，工业品出厂价格仍处下行区间。数据反映居民与生产两端的价格压力差异。') +
      '<div class="grid">' +
      kcard('CPI 平均（2025.1—10）', avg.toFixed(1), '%', '月度同比均值'),
      kcard('CPI 最新（2025-10）', cpi.series[9].value, '%', '同比'),
      kcard('PPI 平均（2025.1—10）', (ppi.series.reduce(function (s, x) { return s + x.value; }, 0) / ppi.series.length).toFixed(1), '%', '月度同比均值'),
      kcard('PPI 最新（2025-10）', ppi.series[9].value, '%', '同比'),
      '</div>' +
      panel('居民消费价格指数 CPI 2025 月度同比', '月度同比，%（可切换图表类型）', cpiBody, srcNote(cpi) + chartTypeControl('cpiMode')) +
      panel('工业生产者出厂价格指数 PPI 2025 月度同比', '月度同比，%（可切换图表类型）', ppiBody, srcNote(ppi) + chartTypeControl('ppiMode')) +
      panel('CPI / PPI 对比', '两条月度同比曲线的对比',
        '<div class="two-col">' +
        '<div>' + C.lineChart(cpi.series, { label: 'CPI %', color: '#2f6cc0' }) + '</div>' +
        '<div>' + C.lineChart(ppi.series, { label: 'PPI %', color: '#d63a3a' }) + '</div></div>',
        srcNote(cpi));
  };

  // ================================================================
  // #/income 收入与消费
  // ================================================================
  VIEWS.income = function () {
    var d = D;
    var mode = VIEWS._state.incMode || 'line';
    var trendBody = mode === 'table'
      ? dataTable([{ k: 'year', label: '年份', numeric: false }, { k: 'value', label: '人均可支配收入（元）', numeric: true }],
          d.incomeTrend.series, { tableId: 'incomeTrend' })
      : C.lineChart(d.incomeTrend.series, { label: '人均可支配收入 元', unit: '元', color: '#0a7d4b' });

    var ckMode = VIEWS._state.ckMode || 'column';
    var ckBody = ckMode === 'table'
      ? dataTable([{ k: 'item', label: '消费项目', numeric: false }, { k: 'value', label: '人均支出（元）', numeric: true }],
          d.consumptionBreakdown.series, { tableId: 'ckBreakdown' })
      : C.barChart(d.consumptionBreakdown.series, { label: '人均消费 元', unit: '元', color: '#b0701f' });

    return '<h1>收入与消费</h1>' +
      '<p class="page-sub">居民人均可支配收入、人均消费支出及其构成 · 国家统计局年度口径</p>' +
      lede('2024 年全国居民人均可支配收入 <strong>' + num(d.income.perCapita) + '</strong> 元，人均消费支出 <strong>' + num(d.consumption.perCapita) + '</strong> 元。城镇居民收入明显高于农村，基尼系数为 <strong>' + d.income.gini + '</strong>。') +
      '<div class="grid">' +
      kcard('人均可支配收入（2024）', num(d.income.perCapita), '元', '全国居民人均'),
      kcard('城镇人均收入', num(d.income.urban), '元', '城镇居民'),
      kcard('农村人均收入', num(d.income.rural), '元', '农村居民'),
      kcard('基尼系数', d.income.gini, '', '居民收入差距'),
      kcard('人均消费支出', num(d.consumption.perCapita), '元', '全国居民人均'),
      kcard('城镇人均消费', num(d.consumption.urban), '元', '城镇居民'),
      kcard('农村人均消费', num(d.consumption.rural), '元', '农村居民'),
      '</div>' +
      panel('人均可支配收入趋势 2019—2024', '全国居民人均可支配收入（元），可切换图表类型', trendBody, srcNote(d.incomeTrend) + chartTypeControl('incMode')) +
      panel('人均消费支出构成 2024', '全国居民人均消费支出八大类（元），可切换图表类型', ckBody, srcNote(d.consumptionBreakdown) + chartTypeControl('ckMode')) +
      panel('城乡收入与消费对比 2024', '城镇与农村人均水平',
        C.barChart([
          { name: '收入-城镇', value: d.income.urban },
          { name: '收入-农村', value: d.income.rural },
          { name: '消费-城镇', value: d.consumption.urban },
          { name: '消费-农村', value: d.consumption.rural }
        ], { label: '元', unit: '元', color: '#7a4bd6' }),
        srcNote(d.income) + srcNote(d.consumption));
  };

  // ================================================================
  // #/industry 工业与投资
  // ================================================================
  VIEWS.industry = function () {
    var d = D;
    var mode = VIEWS._state.indMode || 'line';
    var monthlyBody = mode === 'table'
      ? dataTable([{ k: 'month', label: '月份', numeric: false }, { k: 'value', label: '规上工业增加值同比（%）', numeric: true, d: 1 }],
          d.industryMonthly.series, { tableId: 'industryMonthly' })
      : C.lineChart(d.industryMonthly.series, { label: '规上工业增加值 同比 %', unit: '%', color: '#2f6cc0' });

    return '<h1>工业与投资</h1>' +
      '<p class="page-sub">规模以上工业增加值、产业结构与固定资产投资 · 国家统计局口径</p>' +
      lede('2024 年规模以上工业增加值比上年增长 <strong>' + d.industry.industrialAboveScaleGrowth + '</strong>%。高技术制造业增加值增长 <strong>' + d.industry.highTechGrowth + '</strong>%，装备制造业增长 <strong>' + d.industry.equipmentGrowth + '</strong>%，工业结构向高端化演进。') +
      '<div class="grid">' +
      kcard('规上工业增加值增长（2024）', d.industry.industrialAboveScaleGrowth, '%', '同比'),
      kcard('高技术制造业增长', d.industry.highTechGrowth, '%', '2024 同比'),
      kcard('装备制造业增长', d.industry.equipmentGrowth, '%', '2024 同比'),
      kcard('工业增加值占比', d.industry.valueAddedShare, '%', '占 GDP 比重'),
      kcard('固定资产投资（2024）', num(d.investment.totalFixedAsset), '亿元', '规模以上'),
      kcard('固投增长', d.investment.growth, '%', '2024 同比'),
      kcard('制造业投资增长', d.investment.manufacturingGrowth, '%', '2024 同比'),
      kcard('高技术产业投资增长', d.investment.highTechGrowth, '%', '2024 同比'),
      '</div>' +
      panel('规模以上工业增加值 2025 月度同比', '月度同比，%（可切换图表类型）', monthlyBody, srcNote(d.industryMonthly) + chartTypeControl('indMode')) +
      panel('2024 工业与投资关键增速', '各分项同比增速（%）',
        C.barChart([
          { name: '规上工业', value: d.industry.industrialAboveScaleGrowth },
          { name: '高技术制造', value: d.industry.highTechGrowth },
          { name: '装备制造', value: d.industry.equipmentGrowth },
          { name: '固定资产投资', value: d.investment.growth },
          { name: '制造业投资', value: d.investment.manufacturingGrowth },
          { name: '高技术产业投资', value: d.investment.highTechGrowth }
        ], { label: '同比 %', unit: '%', color: '#1d549e' }),
        srcNote(d.industry) + srcNote(d.investment));
  };

  // ================================================================
  // #/trade 对外贸易
  // ================================================================
  VIEWS.trade = function () {
    var d = D;
    var t = d.trade;
    var mode = VIEWS._state.tradeMode || 'line';
    var trendBody = mode === 'table'
      ? dataTable([{ k: 'year', label: '年份', numeric: false }, { k: 'value', label: '进出口总额（亿元）', numeric: true }],
          d.tradeTrend.series, { tableId: 'tradeTrend' })
      : C.lineChart(d.tradeTrend.series, { label: '进出口总额 亿元', unit: '亿元', color: '#2f6cc0' });

    return '<h1>对外贸易</h1>' +
      '<p class="page-sub">货物进出口总额、顺差与年度趋势 · 国家统计局海关口径</p>' +
      lede('2024 年全国货物进出口总额 <strong>' + num(t.total) + '</strong> 亿元，同比增长 <strong>' + t.growth + '</strong>%。其中出口 <strong>' + num(t.exports) + '</strong> 亿元，进口 <strong>' + num(t.imports) + '</strong> 亿元，贸易顺差 <strong>' + num(t.surplus) + '</strong> 亿元，外贸保持韧性增长。') +
      '<div class="grid">' +
      kcard('进出口总额（2024）', num(t.total), '亿元', '人民币计价'),
      kcard('出口（2024）', num(t.exports), '亿元', '人民币计价'),
      kcard('进口（2024）', num(t.imports), '亿元', '人民币计价'),
      kcard('贸易顺差（2024）', num(t.surplus), '亿元', '出口减进口'),
      kcard('进出口增长（2024）', t.growth, '%', '同比'),
      '</div>' +
      panel('货物进出口总额 2019—2024', '进出口总额（亿元），可切换图表类型', trendBody,
        srcNote(d.tradeTrend) + chartTypeControl('tradeMode')) +
      panel('进出口结构 2024', '出口与进口对比（亿元）',
        C.barChart([
          { name: '出口', value: t.exports },
          { name: '进口', value: t.imports },
          { name: '顺差', value: t.surplus }
        ], { label: '亿元', unit: '亿元', color: '#0a7d4b' }),
        srcNote(t));
  };

  // ================================================================
  // #/regions 地区数据
  // ================================================================
  VIEWS.regions = function () {
    var d = D;
    var regs = d.regions.series;
    return '<h1>地区数据</h1>' +
      '<p class="page-sub">31 个省份 2024 年地区生产总值与排名 · 国家统计局地区口径</p>' +
      lede('2024 年广东、江苏、山东位列全国地区生产总值前三名，均超 <strong>9.8 万亿元</strong>。东部沿海省份经济体量领先，中部与西部省份稳步追赶，区域发展格局持续优化。') +
      '<div class="grid">' +
      kcard('GDP 第一', regs[0].region, '万亿元', num(regs[0].value) + ' 亿元'),
      kcard('GDP 第二', regs[1].region, '万亿元', num(regs[1].value) + ' 亿元'),
      kcard('GDP 第三', regs[2].region, '万亿元', num(regs[2].value) + ' 亿元'),
      kcard('覆盖省份', regs.length, '个', '31 个省市区'),
      '</div>' +
      panel('2024 年各省 GDP 排名（亿元）', '31 个省份地区生产总值，可切换图表类型',
        C.barChart(regs, { label: '地区 GDP', unit: '亿元', color: '#b0701f' }),
        srcNote(d.regions) + chartTypeControl('regionsMode')) +
      panel('2024 年各地区生产总值', '31 个省份，按 GDP 降序排列',
        dataTable([{ k: 'region', label: '地区', numeric: false }, { k: 'value', label: 'GDP（亿元）', numeric: true, d: 1 }],
          regs, { tableId: 'regions', sortKey: 'value', asc: false }),
        srcNote(d.regions));
  };

  // ================================================================
  // #/explorer 数据浏览器
  // ================================================================
  VIEWS.explorer = function () {
    var d = D;
    var sel = VIEWS._state.expKey || 'gdpAnnual';
    var items = [
      { k: 'gdpAnnual', label: '国内生产总值', unit: '亿元', color: '#2f6cc0' },
      { k: 'gdpGrowth', label: 'GDP 同比增速', unit: '%', color: '#d63a3a' },
      { k: 'popTrend', label: '年末人口', unit: '万人', color: '#0a7d4b' },
      { k: 'incomeTrend', label: '人均可支配收入', unit: '元', color: '#7a4bd6' },
      { k: 'tradeTrend', label: '货物进出口总额', unit: '亿元', color: '#b0701f' }
    ];
    var picked = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].k === sel) picked = items[i];
    }
    if (!picked) picked = items[0];
    var series = d[picked.k].series;
    var optsHtml = items.map(function (it) {
      return '<option value="' + it.k + '"' + (it.k === picked.k ? ' selected' : '') + '>' + it.label + '</option>';
    }).join('');

    var chartBody = C.lineChart(series, { label: picked.label + ' ' + picked.unit, unit: picked.unit, color: picked.color });

    return '<h1>数据浏览器</h1>' +
      '<p class="page-sub">按指标交互浏览全国历年数据 · 国家统计局口径</p>' +
      lede('从下拉框选择一项指标，即可查看其 2015—2024 年全国历年走势。所有数据均来自 <strong>国家统计局</strong> 公开统计资料。') +
      '<div class="controls"><label for="exp-key">指标：</label>' +
      '<select id="exp-key" data-yearselect="expKey">' + optsHtml + '</select></div>' +
      panel(picked.label + ' 历年走势', picked.unit + '，全国口径',
        chartBody,
        srcNote(d[picked.k]) + chartTypeControl('expMode'));
  };

  // ---------- 交互控件：事件委托 ----------
  // 图表的"柱状/折线/表格"切换按钮、表格表头排序、以及数据浏览器的指标
  // 下拉选择，均通过 document 上的事件委托实现，页面重渲染后仍可用。
  function bindControls() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest) {
        var group = t.closest('.btn-group[data-charttype]');
        if (group) {
          var mode = t.getAttribute('data-mode');
          if (!mode) return;
          var stateId = group.getAttribute('data-charttype');
          VIEWS._state[stateId] = mode;
          Array.prototype.forEach.call(group.querySelectorAll('button'), function (b) {
            b.classList.toggle('active', b === t);
          });
          renderCurrent();
          return;
        }
        var th = t.closest('th[data-key]');
        if (th) {
          var tableId = th.getAttribute('data-route');
          var wrap = th.closest('.table-wrap[data-sortable]');
          if (wrap && tableId) {
            var key = th.getAttribute('data-key');
            var cur = wrap.getAttribute('data-sortkey');
            var asc = wrap.getAttribute('data-asc') === 'true';
            if (cur === key) asc = !asc; else asc = true;
            VIEWS._state[tableId + 'Sort'] = { key: key, asc: asc };
            renderCurrent();
          }
          return;
        }
      }
    });

    document.addEventListener('change', function (ev) {
      var sel = ev.target;
      if (sel && sel.hasAttribute && sel.hasAttribute('data-yearselect')) {
        var stateId = sel.getAttribute('data-yearselect');
        VIEWS._state[stateId] = sel.value;
        renderCurrent();
      }
    });
  }

  // 触发当前路由重新渲染（复用 main.js 的 render 逻辑）。
  function renderCurrent() {
    var route = location.hash.replace(/^#\/?/, '').split('/')[0].split('?')[0];
    var ROUTES = window.VIEWS_RENDER;
    var fn = ROUTES[route];
    var view = document.getElementById('view');
    if (fn && view) {
      view.innerHTML = fn();
      var NAV_LINKS = document.querySelectorAll('.site-nav a[data-route]');
      Array.prototype.forEach.call(NAV_LINKS, function (a) {
        var on = a.getAttribute('data-route') === route;
        if (on) { a.setAttribute('aria-current', 'page'); a.classList.add('active'); }
        else { a.removeAttribute('aria-current'); a.classList.remove('active'); }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindControls);
  } else {
    bindControls();
  }

  window.VIEWS_RENDER = {
    '': VIEWS.home,
    gdp: VIEWS.gdp,
    population: VIEWS.population,
    employment: VIEWS.employment,
    prices: VIEWS.prices,
    income: VIEWS.income,
    industry: VIEWS.industry,
    trade: VIEWS.trade,
    regions: VIEWS.regions,
    explorer: VIEWS.explorer
  };

  window.VIEWS = VIEWS;
})();
