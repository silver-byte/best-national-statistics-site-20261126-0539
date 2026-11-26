window.USViews = (function () {
  const D = window.USData;
  const C = window.USCharts;
  const COLORS = C.COLORS;

  function card(label, value, meta, source) {
    return '<div class="card"><p class="card-label">' + label + '</p>' +
      '<p class="card-value">' + value + '</p>' +
      (meta ? '<p class="card-meta">' + meta + '</p>' : '') +
      '<p class="card-source">' + source + '</p></div>';
  }

  function pageShell(title, sub, body) {
    return '<div class="page-head"><h1>' + title + '</h1><p>' + sub + '</p></div>' + body;
  }

  function panel(title, sub, body) {
    return '<div class="panel">' +
      '<div class="panel-head"><div><h2>' + title + '</h2>' +
      (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div></div>' +
      '<div class="panel-body">' + body + '</div></div>';
  }

  function chartPanel(title, sub, svg) {
    return '<div class="panel">' +
      '<div class="panel-head"><div><h2>' + title + '</h2>' +
      (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div></div>' +
      '<div class="panel-body chart-body"><div class="chart-wrap">' + svg + '</div></div></div>';
  }

  function toYearPairs(series) {
    return series.map(function (d) { return { label: d.year, value: d.value }; });
  }
  function toLabelPairs(series, key) {
    return series.map(function (d) { return { label: String(d[key]), value: d.value }; });
  }

  /* ---------- OVERVIEW ---------- */
  function overview() {
    const gdp = D.GDP.series[D.GDP.series.length - 1];
    const pop = D.POPULATION.series[D.POPULATION.series.length - 1];
    const unemp = D.UNEMPLOYMENT.series[D.UNEMPLOYMENT.series.length - 1];
    const cpi = D.CPI.series[D.CPI.series.length - 1];
    const heads =
      card('Gross Domestic Product', '$' + gdp.value.toFixed(2) + ' trillion', 'current dollars, ' + gdp.year, D.GDP.source) +
      card('Population', pop.value.toFixed(1) + ' million', 'January ' + pop.year + ' estimate', D.POPULATION.source) +
      card('Unemployment', unemp.value.toFixed(1) + '%', 'seasonally adjusted, ' + unemp.m, D.UNEMPLOYMENT.source) +
      card('Consumer Price Index', cpi.value.toFixed(1), 'all items, 1982-84 = 100, ' + cpi.m, D.CPI.source);

    const gdpSvg = C.lineChart(toYearPairs(D.GDP.series), {
      color: COLORS.navy,
      fmtVal: function (v) { return '$' + v.toFixed(1) + 'T'; },
      fmtTick: function (v) { return '$' + v.toFixed(0) + 'T'; }
    });
    const popSvg = C.lineChart(toYearPairs(D.POPULATION.series), {
      color: COLORS.blue,
      fmtVal: function (v) { return v.toFixed(1) + 'M'; }
    });

    return pageShell('Overview', 'The nation at a glance: output, people, jobs, and prices across the most recent published reference periods.',
      '<div class="headline-grid">' + heads + '</div>' +
      chartPanel('Real GDP, 2015-2024', D.GDP.period + ' &middot; ' + D.GDP.source, gdpSvg) +
      chartPanel('Population, 2015-2025', D.POPULATION.period + ' &middot; ' + D.POPULATION.source, popSvg));
  }

  /* ---------- ECONOMY ---------- */
  function economy() {
    const series = D.GDP.series;
    const lastGdp = series[series.length - 1];
    const heads =
      card('GDP', '$' + lastGdp.value.toFixed(2) + ' trillion', 'current dollars, ' + lastGdp.year, D.GDP.source) +
      card('Real GDP Growth', C.fmtPct(D.GDP_GROWTH.series[D.GDP_GROWTH.series.length - 1].value), 'percent change, real, ' + D.GDP_GROWTH.series[D.GDP_GROWTH.series.length - 1].year, D.GDP_GROWTH.source) +
      card('GDP per Capita', '$89,000', 'nominal, approximate', 'Derived from BEA GDP and Census population');

    const indOptions = [
      ['gdp', 'GDP (current $)'],
      ['growth', 'Real GDP growth (%)'],
      ['quarterly', 'Real GDP, quarterly (%)']
    ].map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');

    const yearOptions = series.map(function (d) {
      return '<option value="' + d.year + '">' + d.year + '</option>';
    }).join('');

    const controls =
      '<div class="controls" data-scope="economy">' +
      '<label>Indicator <select class="ctrl-ind" data-ind>' + indOptions + '</select></label>' +
      '<label>Through year <select class="ctrl-year" data-year>' + yearOptions + '</select></label>' +
      '<div class="seg" data-type><button type="button" data-t="line" class="active">Line</button><button type="button" data-t="bar">Bar</button></div>' +
      '</div>';

    const chart = economyChart('gdp', series.length - 1, 'line');

    return pageShell('Economy', 'National output and its growth through time. Switch the indicator, the year window, and the chart style.',
      '<div class="headline-grid">' + heads + '</div>' +
      '<div class="panel">' +
      '<div class="panel-head"><div><h2>GDP series explorer</h2><div class="sub">All controls are live.</div></div>' + controls + '</div>' +
      '<div class="panel-body chart-body"><div class="chart-wrap" data-chart>' + chart + '</div></div></div>');
  }

  function economyChart(ind, yearIdx, type) {
    let data;
    if (ind === 'growth') data = toYearPairs(D.GDP_GROWTH.series);
    else if (ind === 'quarterly') data = toLabelPairs(D.GDP_QUARTERLY.series, 'q');
    else data = toYearPairs(D.GDP.series);

    if (ind !== 'quarterly' && yearIdx != null && yearIdx < data.length) {
      data = data.slice(0, yearIdx + 1);
    }
    const col = ind === 'growth' ? COLORS.green : (ind === 'quarterly' ? COLORS.gold : COLORS.navy);
    const fv = ind === 'growth' ? C.fmtPct : function (v) { return '$' + v.toFixed(1) + 'T'; };
    const ft = ind === 'growth' ? C.fmtPct : function (v) { return '$' + v.toFixed(0) + 'T'; };
    if (type === 'bar') {
      return C.barChart(data, { color: col, fmtVal: fv });
    }
    return C.lineChart(data, { color: col, fmtVal: fv, fmtTick: ft });
  }

  /* ---------- POPULATION ---------- */
  function population() {
    const pop = D.POPULATION.series[D.POPULATION.series.length - 1];
    const heads =
      card('Resident Population', pop.value.toFixed(1) + ' million', 'January ' + pop.year + ' estimate', D.POPULATION.source) +
      card('Population Growth', C.fmtPct(D.POP_GROWTH.series[D.POP_GROWTH.series.length - 1].value), 'percent change, prior year', D.POP_GROWTH.source);

    const popSvg = C.lineChart(toYearPairs(D.POPULATION.series), {
      color: COLORS.blue,
      fmtVal: function (v) { return v.toFixed(1) + 'M'; }
    });
    const ageSvg = C.donut(toLabelPairs(D.AGE_STRUCTURE.series, 'group'));

    return pageShell('Population', 'Resident population and its age structure from the Census Bureau vintage estimates.',
      '<div class="headline-grid">' + heads + '</div>' +
      chartPanel('Resident Population, 2015-2025', D.POPULATION.period + ' &middot; ' + D.POPULATION.source, popSvg) +
      chartPanel('Age Structure, 2024', D.AGE_STRUCTURE.period + ' &middot; ' + D.AGE_STRUCTURE.source, ageSvg));
  }

  /* ---------- JOBS ---------- */
  function jobs() {
    const L = D.LABOR;
    const unemp = D.UNEMPLOYMENT.series[D.UNEMPLOYMENT.series.length - 1];
    const heads =
      card('Civilian Labor Force', L.laborForce.toFixed(1) + ' million', 'December 2024', L.source) +
      card('Employment', L.employment.toFixed(1) + ' million', 'December 2024', L.source) +
      card('Unemployment Rate', L.unemployment.toFixed(1) + '%', 'December 2024', L.source) +
      card('Participation Rate', C.fmtPct(L.participationRate), 'December 2024', L.source);

    const unempSvg = C.lineChart(toLabelPairs(D.UNEMPLOYMENT.series, 'm'), {
      color: COLORS.accent,
      fmtVal: C.fmtPct
    });
    const paySvg = C.barChart(toLabelPairs(D.PAYROLLS.series, 'm'), {
      color: function () { return COLORS.navy; },
      fmtVal: function (v) { return (v > 0 ? '+' : '') + v + 'k'; }
    });
    const wageSvg = C.lineChart(toLabelPairs(D.WAGES.series, 'm'), {
      color: COLORS.green,
      fmtVal: function (v) { return '$' + v.toFixed(2); }
    });

    return pageShell('Jobs', 'The labor market: unemployment, payroll changes, and earnings.',
      '<div class="headline-grid">' + heads + '</div>' +
      chartPanel('Unemployment Rate, 2021-2024', D.UNEMPLOYMENT.period + ' &middot; ' + D.UNEMPLOYMENT.source, unempSvg) +
      chartPanel('Nonfarm Payrolls, Monthly Change, 2024', D.PAYROLLS.period + ' &middot; ' + D.PAYROLLS.source, paySvg) +
      chartPanel('Average Hourly Earnings, 2020-2024', D.WAGES.period + ' &middot; ' + D.WAGES.source, wageSvg));
  }

  /* ---------- PRICES ---------- */
  function prices() {
    const cpi = D.CPI.series[D.CPI.series.length - 1];
    const yoy = D.CPI_YOY.series[D.CPI_YOY.series.length - 1];
    const heads =
      card('Consumer Price Index', cpi.value.toFixed(1), 'all items, 1982-84 = 100, ' + cpi.m, D.CPI.source) +
      card('Inflation (YoY)', C.fmtPct(yoy.value), 'annual percent change, ' + yoy.year, D.CPI_YOY.source) +
      card('Year-Ago CPI', D.CPI.series[D.CPI.series.length - 2].value.toFixed(1), 'index value, prior period', D.CPI.source);

    const cpiSvg = C.lineChart(toLabelPairs(D.CPI.series, 'm'), {
      color: COLORS.accent,
      fmtVal: function (v) { return v.toFixed(1); }
    });
    const yoySvg = C.barChart(toYearPairs(D.CPI_YOY.series), {
      color: function () { return COLORS.gold; },
      fmtVal: C.fmtPct
    });

    return pageShell('Prices', 'Consumer price inflation from the Consumer Price Index.',
      '<div class="headline-grid">' + heads + '</div>' +
      chartPanel('CPI All Items, 2021-2024', D.CPI.period + ' &middot; ' + D.CPI.source, cpiSvg) +
      chartPanel('Annual Inflation, 2015-2024', D.CPI_YOY.period + ' &middot; ' + D.CPI_YOY.source, yoySvg));
  }

  /* ---------- INCOME ---------- */
  function income() {
    const inc = D.INCOME.series[D.INCOME.series.length - 1];
    const heads =
      card('Median Household Income', '$' + inc.value.toLocaleString('en-US'), 'real, 2023 dollars, ' + inc.year, D.INCOME.source);

    const incSvg = C.lineChart(toYearPairs(D.INCOME.series), {
      color: COLORS.green,
      fmtVal: function (v) { return '$' + (v / 1000).toFixed(1) + 'k'; }
    });
    const spendSvg = C.donut(toLabelPairs(D.SPENDING.series, 'category'));

    return pageShell('Income', 'Household income and how households spend it.',
      '<div class="headline-grid">' + heads + '</div>' +
      chartPanel('Real Median Household Income, 2019-2023', D.INCOME.period + ' &middot; ' + D.INCOME.source, incSvg) +
      chartPanel('Where the Money Goes, 2022-2023', D.SPENDING.period + ' &middot; ' + D.SPENDING.source, spendSvg));
  }

  /* ---------- TRADE ---------- */
  function trade() {
    const T = D.TRADE_TOTALS;
    const heads =
      card('Exports', '$' + T.exports.toFixed(0) + 'B', 'goods and services, 2024', D.TRADE_TOTALS.source) +
      card('Imports', '$' + T.imports.toFixed(0) + 'B', 'goods and services, 2024', D.TRADE_TOTALS.source) +
      card('Trade Balance', '$' + T.balance.toFixed(0) + 'B', 'deficit, 2024', D.TRADE_TOTALS.source);

    const exp = D.TRADE_BY_YEAR.exports.map(function (d) { return { label: d.year, value: d.value }; });
    const imp = D.TRADE_BY_YEAR.imports.map(function (d) { return { label: d.year, value: d.value }; });
    const linesSvg = C.multiline([{ label: 'Exports', color: COLORS.green, data: exp }, { label: 'Imports', color: COLORS.accent, data: imp }],
      function (v) { return '$' + v.toFixed(0) + 'B'; });

    const p = D.TRADE_PARTNERS.series.slice().sort(function (a, b) {
      return (b.exports + b.imports) - (a.exports + a.imports);
    });

    return pageShell('Trade', 'U.S. trade in goods and services with its largest partners. Use the search box and sortable columns.',
      '<div class="headline-grid">' + heads + '</div>' +
      chartPanel('Exports and Imports, 2015-2024', D.TRADE_BY_YEAR.period + ' &middot; ' + D.TRADE_BY_YEAR.source, linesSvg) +
      '<div class="panel">' +
      '<div class="panel-head"><div><h2>Top Goods-Trading Partners, 2024</h2><div class="sub">Click a column header to sort. Filter with the search box.</div></div>' +
      '<input type="text" class="ctrl-search" data-search placeholder="Filter partners..." aria-label="Filter partners">' +
      '</div>' +
      '<div class="panel-body">' +
      '<div class="data-table-wrap"><table class="data-table" data-table>' +
      '<thead><tr><th class="left sortable" data-sort="country">Country</th>' +
      '<th class="sortable" data-sort="exports">Exports</th>' +
      '<th class="sortable" data-sort="imports">Imports</th>' +
      '<th class="sortable" data-sort="total">Total trade</th></tr></thead>' +
      '<tbody>' + partnerRows(p) + '</tbody></table></div>' +
      '<div class="table-foot">' + D.TRADE_PARTNERS.period + ' &middot; ' + D.TRADE_PARTNERS.source + '</div>' +
      '</div></div>');
  }

  function partnerRows(rows) {
    return rows.map(function (r) {
      const total = r.exports + r.imports;
      return '<tr><td class="left">' + C.esc(r.country) + '</td>' +
        '<td class="num">$' + r.exports.toFixed(1) + 'B</td>' +
        '<td class="num">$' + r.imports.toFixed(1) + 'B</td>' +
        '<td class="num">$' + total.toFixed(1) + 'B</td></tr>';
    }).join('');
  }

  /* ---------- STATES ---------- */
  function states() {
    const rows = D.STATES.series.slice().sort(function (a, b) { return a.rank - b.rank; });

    const options = D.STATES.series.map(function (s) {
      return '<option value="' + C.esc(s.state) + '">' + C.esc(s.state) + '</option>';
    }).join('');

    return pageShell('States', 'Gross domestic product by state. Pick two states to compare, filter the list, and sort by any column.',
      '<div class="panel">' +
      '<div class="panel-head"><div><h2>Compare State GDP</h2><div class="sub">Choose up to two states to compare side by side.</div></div>' +
      '<div class="controls" data-scope="states">' +
      '<label>State A <select class="ctrl-sa" data-sa>' + options + '</select></label>' +
      '<label>State B <select class="ctrl-sb" data-sb>' + options + '</select></label>' +
      '</div></div>' +
      '<div class="panel-body"><div class="compare-result" data-cmp>' + stateCompare(rows[0].state, rows[1].state) + '</div></div>' +
      '</div>' +
      '<div class="panel">' +
      '<div class="panel-head"><div><h2>GDP by State, 2024</h2><div class="sub">Click a column header to sort. Filter with the search box.</div></div>' +
      '<input type="text" class="ctrl-search" data-search placeholder="Filter states..." aria-label="Filter states">' +
      '</div>' +
      '<div class="panel-body">' +
      '<div class="data-table-wrap"><table class="data-table" data-table>' +
      '<thead><tr><th class="left sortable" data-sort="state">State</th>' +
      '<th class="sortable" data-sort="rank">Rank</th>' +
      '<th class="sortable" data-sort="gdp">GDP</th>' +
      '<th class="sortable" data-sort="share">Share of U.S.</th></tr></thead>' +
      '<tbody>' + stateRows(rows) + '</tbody></table></div>' +
      '<div class="table-foot">' + D.STATES.period + ' &middot; ' + D.STATES.source + '</div>' +
      '</div></div>');
  }

  function stateRows(rows) {
    return rows.map(function (r) {
      return '<tr><td class="left">' + C.esc(r.state) + '</td>' +
        '<td class="num">' + r.rank + '</td>' +
        '<td class="num">$' + r.gdp.toFixed(0) + 'B</td>' +
        '<td class="num">' + r.share.toFixed(1) + '%</td></tr>';
    }).join('');
  }

  function stateCompare(a, b) {
    const rows = D.STATES.series;
    function find(s) { return rows.filter(function (r) { return r.state === s; })[0]; }
    const sa = find(a), sb = find(b);
    if (!sa || !sb) return '<p>Select two states to compare.</p>';
    const leader = sa.gdp >= sb.gdp ? sa.state : sb.state;
    const gap = Math.abs(sa.gdp - sb.gdp);
    return '<div class="query-result"><p><b>' + C.esc(sa.state) + '</b>: $' + sa.gdp.toFixed(0) + 'B &nbsp;&middot;&nbsp; ' +
      '<b>' + C.esc(sb.state) + '</b>: $' + sb.gdp.toFixed(0) + 'B</p>' +
      '<p>' + C.esc(leader) + ' leads by $' + gap.toFixed(0) + 'B in GDP (' + D.STATES.period + ').</p></div>';
  }

  /* ---------- EXPLORER ---------- */
  function explorer() {
    const indOptions = D.EXPLORER.map(function (e) {
      return '<option value="' + e.id + '">' + e.label + '</option>';
    }).join('');

    return pageShell('Explorer', 'Query the dataset: choose an indicator, a comparison operator, and a threshold to filter rows.',
      '<div class="panel">' +
      '<div class="panel-head"><div><h2>Data Explorer</h2><div class="sub">Run a filter over any indicator series.</div></div></div>' +
      '<div class="panel-body">' +
      '<div class="controls" data-scope="explorer">' +
      '<label>Indicator <select class="ctrl-x" data-xind>' + indOptions + '</select></label>' +
      '<label>Operator <select class="ctrl-x" data-xop><option value="gt">&gt;</option><option value="lt">&lt;</option><option value="eq">=</option></select></label>' +
      '<label>Value <input type="number" class="ctrl-x" data-xval step="any" value="0"></label>' +
      '<button type="button" class="ctrl-x" data-xrun>Run query</button>' +
      '</div>' +
      '<div class="query-result" data-xout></div>' +
      '<div class="data-table-wrap"><table class="data-table explorer-table" data-xtable>' +
      '<thead><tr><th class="left">Series</th><th>Value</th><th>Period</th></tr></thead>' +
      '<tbody></tbody></table></div>' +
      '</div></div>');
  }

  return { overview: overview, economy: economy, population: population, jobs: jobs, prices: prices, income: income, trade: trade, states: states, explorer: explorer };
})();