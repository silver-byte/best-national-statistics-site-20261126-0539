(function () {
  'use strict';

  var D = window.USData;
  var C = window.USCharts;
  var V = window.USViews;
  var viewEl = document.getElementById('view');

  var ROUTES = {
    '/': V.overview,
    'economy': V.economy,
    'population': V.population,
    'jobs': V.jobs,
    'prices': V.prices,
    'income': V.income,
    'trade': V.trade,
    'states': V.states,
    'explorer': V.explorer
  };

  function currentRoute() {
    var raw = window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '').toLowerCase();
    return raw === '' ? '/' : raw;
  }

  function setActiveNav(route) {
    var links = document.querySelectorAll('.main-nav a');
    for (var i = 0; i < links.length; i++) {
      var dataRoute = links[i].getAttribute('data-route');
      var isActive = dataRoute === route || (route === '/' && dataRoute === '/');
      if (isActive) links[i].classList.add('active');
      else links[i].classList.remove('active');
    }
  }

  function render() {
    var route = currentRoute();
    var fn = ROUTES[route] || ROUTES['/'];
    viewEl.innerHTML = fn();
    setActiveNav(route);
    bindControls(route);
    viewEl.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function toYearPairs(series) {
    return series.map(function (d) { return { label: d.year, value: d.value }; });
  }
  function toLabelPairs(series, key) {
    return series.map(function (d) { return { label: String(d[key]), value: d.value }; });
  }

  /* ----- Economy chart (mirrors views.js economyChart) ----- */
  function economyChart(ind, yearIdx, type) {
    var data;
    if (ind === 'growth') data = toYearPairs(D.GDP_GROWTH.series);
    else if (ind === 'quarterly') data = toLabelPairs(D.GDP_QUARTERLY.series, 'q');
    else data = toYearPairs(D.GDP.series);

    if (ind !== 'quarterly' && yearIdx != null && yearIdx < data.length) {
      data = data.slice(0, yearIdx + 1);
    }
    var col = ind === 'growth' ? C.COLORS.green : (ind === 'quarterly' ? C.COLORS.gold : C.COLORS.navy);
    var fv = ind === 'growth' ? C.fmtPct : function (v) { return '$' + v.toFixed(1) + 'T'; };
    var ft = ind === 'growth' ? C.fmtPct : function (v) { return '$' + v.toFixed(0) + 'T'; };
    if (type === 'bar') return C.barChart(data, { color: col, fmtVal: fv });
    return C.lineChart(data, { color: col, fmtVal: fv, fmtTick: ft });
  }

  /* ----- Trade table rows ----- */
  function partnerRows(rows) {
    return rows.map(function (r) {
      var total = r.exports + r.imports;
      return '<tr><td class="left">' + C.esc(r.country) + '</td>' +
        '<td class="num">$' + r.exports.toFixed(1) + 'B</td>' +
        '<td class="num">$' + r.imports.toFixed(1) + 'B</td>' +
        '<td class="num">$' + total.toFixed(1) + 'B</td></tr>';
    }).join('');
  }

  /* ----- States helpers ----- */
  function stateRows(rows) {
    return rows.map(function (r) {
      return '<tr><td class="left">' + C.esc(r.state) + '</td>' +
        '<td class="num">' + r.rank + '</td>' +
        '<td class="num">$' + r.gdp.toFixed(0) + 'B</td>' +
        '<td class="num">' + r.share.toFixed(1) + '%</td></tr>';
    }).join('');
  }

  function stateCompare(a, b) {
    var rows = D.STATES.series;
    function find(s) { return rows.filter(function (r) { return r.state === s; })[0]; }
    var sa = find(a), sb = find(b);
    if (!sa || !sb) return '<p>Select two states to compare.</p>';
    var leader = sa.gdp >= sb.gdp ? sa.state : sb.state;
    var gap = Math.abs(sa.gdp - sb.gdp);
    return '<div class="query-result"><p><b>' + C.esc(sa.state) + '</b>: $' + sa.gdp.toFixed(0) + 'B &nbsp;&middot;&nbsp; ' +
      '<b>' + C.esc(sb.state) + '</b>: $' + sb.gdp.toFixed(0) + 'B</p>' +
      '<p>' + C.esc(leader) + ' leads by $' + gap.toFixed(0) + 'B in GDP (' + D.STATES.period + ').</p></div>';
  }

  /* ----- Sortable table ----- */
  function sortKeyFor(row, key) {
    return key === 'total' ? (row.exports + row.imports) : row[key];
  }

  /* ----- Explorer query ----- */
  function fmtExplorerValue(e, v) {
    if (e.format === 'P') return v.toFixed(1) + '%';
    if (e.format === 'M') return '$' + v.toLocaleString('en-US');
    if (e.format === 'B') return '$' + v.toFixed(0) + 'B';
    return String(v);
  }

  function runExplorer(scope) {
    var eid = scope.querySelector('[data-xind]').value;
    var op = scope.querySelector('[data-xop]').value;
    var val = parseFloat(scope.querySelector('[data-xval]').value) || 0;
    var e = null;
    for (var i = 0; i < D.EXPLORER.length; i++) {
      if (D.EXPLORER[i].id === eid) { e = D.EXPLORER[i]; break; }
    }
    if (!e) return;
    var matched = e.series.filter(function (d) {
      if (op === 'gt') return d.value > val;
      if (op === 'lt') return d.value < val;
      return d.value === val;
    });
    var out = scope.querySelector('[data-xout]');
    out.innerHTML = '<p><b>' + matched.length + '</b> of ' + e.series.length +
      ' rows match <b>' + C.esc(e.label) + '</b> ' + op + ' ' + val + '.</p>';
    var tbody = scope.querySelector('[data-xtable] tbody');
    var rows = matched.map(function (d) {
      return '<tr><td class="left">' + C.esc(e.label) + '</td>' +
        '<td>' + fmtExplorerValue(e, d.value) + '</td>' +
        '<td>' + C.esc(String(d[e.labelKey])) + '</td></tr>';
    }).join('');
    tbody.innerHTML = rows;
  }

  /* ----- Control binding per view ----- */
  function bindControls(route) {
    if (route === 'economy') bindEconomy();
    else if (route === 'trade') bindTrade();
    else if (route === 'states') bindStates();
    else if (route === 'explorer') bindExplorer();
  }

  function bindEconomy() {
    var scope = viewEl.querySelector('.controls[data-scope="economy"]');
    if (!scope) return;
    var indSel = scope.querySelector('[data-ind]');
    var yearSel = scope.querySelector('[data-year]');
    var typeBtns = scope.querySelectorAll('[data-type] button[data-t]');
    var chartWrap = viewEl.querySelector('[data-chart]');
    var currentInd = 'gdp', currentYearIdx = D.GDP.series.length - 1, currentType = 'line';

    function redraw() {
      chartWrap.innerHTML = economyChart(currentInd, currentYearIdx, currentType);
    }

    indSel.addEventListener('change', function () {
      currentInd = indSel.value;
      yearSel.innerHTML = D.GDP.series.map(function (d) {
        return '<option value="' + d.year + '">' + d.year + '</option>';
      }).join('');
      currentYearIdx = D.GDP.series.length - 1;
      yearSel.value = D.GDP.series[D.GDP.series.length - 1].year;
      redraw();
    });

    yearSel.addEventListener('change', function () {
      currentYearIdx = parseInt(yearSel.value, 10);
      redraw();
    });

    for (var i = 0; i < typeBtns.length; i++) {
      typeBtns[i].addEventListener('click', function () {
        for (var j = 0; j < typeBtns.length; j++) typeBtns[j].classList.remove('active');
        this.classList.add('active');
        currentType = this.getAttribute('data-t');
        redraw();
      });
    }

    redraw();
  }

  function bindTable(container, data, rowFn) {
    var search = container.querySelector('[data-search]');
    var table = container.querySelector('[data-table]');
    if (!table) return;
    var sortKey = null, sortDir = 'asc';
    var ths = table.querySelectorAll('th.sortable');
    for (var i = 0; i < ths.length; i++) {
      ths[i].addEventListener('click', function () {
        var k = this.getAttribute('data-sort');
        if (sortKey === k) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        else { sortKey = k; sortDir = 'asc'; }
        apply();
      });
    }
    function filtered() {
      if (!search || !search.value) return data;
      var q = search.value.toLowerCase();
      return data.filter(function (r) {
        var name = String(r[Object.keys(r).filter(function (kk) { return typeof r[kk] === 'string'; })[0]] || '');
        return name.toLowerCase().indexOf(q) !== -1;
      });
    }
    function apply() {
      var rows = filtered();
      if (sortKey) {
        rows = rows.slice().sort(function (a, b) {
          var av = sortKeyFor(a, sortKey), bv = sortKeyFor(b, sortKey);
          var cmp;
          if (typeof av === 'number' && typeof bv === 'number') cmp = av - bv;
          else cmp = String(av).localeCompare(String(bv));
          return sortDir === 'desc' ? -cmp : cmp;
        });
        for (var i = 0; i < ths.length; i++) {
          ths[i].classList.remove('sorted');
          if (ths[i].getAttribute('data-sort') === sortKey) ths[i].classList.add('sorted');
        }
      }
      table.querySelector('tbody').innerHTML = rowFn(rows);
    }
    if (search) search.addEventListener('input', apply);
    apply();
  }

  function bindTrade() {
    var container = viewEl.querySelector('.data-table-wrap') || viewEl;
    bindTable(container, D.TRADE_PARTNERS.series, partnerRows);
  }

  function bindStates() {
    var scope = viewEl.querySelector('.controls[data-scope="states"]');
    var cmp = viewEl.querySelector('[data-cmp]');
    if (scope) {
      var sa = scope.querySelector('[data-sa]');
      var sb = scope.querySelector('[data-sb]');
      function updateCompare() {
        cmp.innerHTML = stateCompare(sa.value, sb.value);
      }
      sa.addEventListener('change', updateCompare);
      sb.addEventListener('change', updateCompare);
    }
    var container = viewEl.querySelector('.data-table-wrap') || viewEl;
    bindTable(container, D.STATES.series, stateRows);
  }

  function bindExplorer() {
    var scope = viewEl.querySelector('.controls[data-scope="explorer"]');
    if (!scope) return;
    var run = scope.querySelector('[data-xrun]');
    run.addEventListener('click', function () { runExplorer(viewEl); });
    runExplorer(viewEl);
  }

  window.addEventListener('hashchange', render);
  window.addEventListener('DOMContentLoaded', render);
})();