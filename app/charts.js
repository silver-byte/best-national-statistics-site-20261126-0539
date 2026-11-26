// charts.js — 全国统计数据网站 手写 SVG 图表库（无第三方依赖）
//
// 通过 window.CHART 暴露三个图表渲染函数：
//   CHART.lineChart(series, opts)  折线图（支持多条线、负值、零轴、刻度网格）
//   CHART.barChart(series, opts)   柱状图（含阈值强调色）
//   CHART.pieChart(series, opts)   环形图（含图例与百分比）
// 每个函数均返回一个 SVG 字符串，由 views.js 注入页面。
//
// series 为 { label|name|value } 对象的数组；opts 可覆盖标题、单位、颜色、
// 宽高、边距、标签格式与小数位。所有输出为纯字符串拼接，方便安全注入。

(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';

  var DEFAULTS = {
    width: 820,
    height: 400,
    margin: { top: 24, right: 24, bottom: 48, left: 64 },
    color: '#2f6cc0',
    colors: ['#2f6cc0', '#d63a3a', '#0a7d4b', '#b0701f', '#7a4bd6', '#1d549e', '#c85c9e'],
    label: null,
    unit: '',
    decimals: 0,
    strokeWidth: 3,
    gridTicks: 4,
    radius: null,
    threshold: 0,
    negativeColor: '#0a7d4b',
    baselineColor: '#dfe7f0',
    fontSize: 13,
    axisColor: '#8fa3c2'
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function extend(target, src) {
    for (var k in src) {
      if (Object.prototype.hasOwnProperty.call(src, k)) target[k] = src[k];
    }
    return target;
  }

  function round(v, d) {
    d = (d == null ? 0 : d);
    var p = Math.pow(10, d);
    return Math.round(v * p) / p;
  }

  function fmtFull(v, d) {
    return String(round(v, d == null ? 0 : d));
  }

  function fmtShort(v, d) {
    d = (d == null ? 0 : d);
    var av = Math.abs(v);
    if (av >= 10000) return round(v / 10000, d) + '万';
    if (av >= 1000) return round(v / 1000, d) + 'k';
    return fmtFull(v, d);
  }

  function niceMax(max) {
    if (max <= 0) return 1;
    var exp = Math.floor(Math.log(max) / Math.LN10);
    var base = Math.pow(10, exp);
    var n = max / base;
    var nice;
    if (n <= 1) nice = 1;
    else if (n <= 2) nice = 2;
    else if (n <= 2.5) nice = 2.5;
    else if (n <= 5) nice = 5;
    else nice = 10;
    return nice * base;
  }

  function attr(name, value) {
    return ' ' + name + '="' + esc(value) + '"';
  }

  function seriesLabel(s) {
    var k = s.label || s.name || s.year || s.month || s.quarter || s.item || s.industry || s.region;
    return k != null ? String(k) : '';
  }

  // ---------- 折线图 ----------
  function lineChart(series, opts) {
    opts = extend(extend({}, DEFAULTS), opts || {});
    var m = opts.margin;
    var innerW = opts.width - m.left - m.right;
    var innerH = opts.height - m.top - m.bottom;

    var vals = [];
    var labels = [];
    var i;
    for (i = 0; i < series.length; i++) {
      vals.push(series[i].value);
      labels.push(seriesLabel(series[i]));
    }

    var min = Math.min.apply(Math, vals);
    var max = Math.max.apply(Math, vals);
    var rawMax = niceMax(Math.max(Math.abs(max), Math.abs(min)));

    var yMin = min < 0 ? -rawMax : 0;
    var yMax = max > 0 ? rawMax : rawMax;
    var span = (yMax - yMin) || 1;

    function yScale(v) {
      return m.top + innerH * (1 - (v - yMin) / span);
    }
    function xScale(idx) {
      return m.left + (series.length > 1 ? (idx * innerW) / (series.length - 1) : innerW / 2);
    }

    var sb = [];
    var zeroY = yScale(0);

    var ticks = opts.gridTicks + 1;
    for (i = 0; i <= ticks; i++) {
      var yv = yMin + (span * i) / ticks;
      var y = yScale(yv);
      sb.push('<line' + attr('x1', m.left) + attr('y1', y) + attr('x2', m.left + innerW) + attr('y2', y) +
        attr('stroke', opts.baselineColor) + attr('stroke-width', 1) + '/>');
      sb.push('<text' + attr('x', m.left - 8) + attr('y', y + 4) + attr('text-anchor', 'end') +
        attr('font-size', opts.fontSize - 2) + attr('fill', opts.axisColor) + '>' +
        esc(fmtShort(yv, opts.decimals)) + '</text>');
    }
    sb.push('<line' + attr('x1', m.left) + attr('y1', zeroY) + attr('x2', m.left + innerW) + attr('y2', zeroY) +
      attr('stroke', '#7f8ea4') + attr('stroke-width', 1.5) + '/>');

    var d = '';
    for (i = 0; i < series.length; i++) {
      var x = xScale(i);
      var y = yScale(series[i].value);
      d += (i === 0 ? 'M' : ' L') + round(x, 2) + ' ' + round(y, 2);
    }
    sb.push('<path' + attr('d', d) + attr('fill', 'none') + attr('stroke', opts.color) +
      attr('stroke-width', opts.strokeWidth) + attr('stroke-linejoin', 'round') +
      attr('stroke-linecap', 'round') + '/>');

    for (i = 0; i < series.length; i++) {
      var px = xScale(i);
      var py = yScale(series[i].value);
      var col = series[i].value < opts.threshold && opts.threshold ? opts.negativeColor : opts.color;
      sb.push('<circle' + attr('cx', round(px, 2)) + attr('cy', round(py, 2)) + attr('r', 4) +
        attr('fill', col) + attr('stroke', '#ffffff') + attr('stroke-width', 2) + '/>');
      sb.push('<text' + attr('x', round(px, 2)) + attr('y', round(py - 10, 2)) + attr('text-anchor', 'middle') +
        attr('font-size', opts.fontSize - 2) + attr('font-weight', 700) + attr('fill', '#1c2b3a') + '>' +
        esc(fmtFull(series[i].value, opts.decimals)) + '</text>');
    }

    var labStep = Math.ceil(series.length / Math.max(1, Math.floor(innerW / 60)));
    for (i = 0; i < series.length; i++) {
      if (i % labStep !== 0 && i !== series.length - 1) continue;
      var lx = xScale(i);
      var anchor = i === 0 ? 'start' : (i === series.length - 1 ? 'end' : 'middle');
      sb.push('<text' + attr('x', round(lx, 2)) + attr('y', m.top + innerH + 22) + attr('text-anchor', anchor) +
        attr('font-size', opts.fontSize - 2) + attr('fill', opts.axisColor) + '>' + esc(labels[i]) + '</text>');
    }

    return chartWrap(sb.join(''), opts);
  }

  // ---------- 柱状图 ----------
  function barChart(series, opts) {
    opts = extend(extend({}, DEFAULTS), opts || {});
    var m = opts.margin;
    var innerW = opts.width - m.left - m.right;
    var innerH = opts.height - m.top - m.bottom;

    var vals = [];
    var labels = [];
    var i;
    for (i = 0; i < series.length; i++) {
      vals.push(series[i].value);
      labels.push(seriesLabel(series[i]));
    }

    var max = Math.max.apply(Math, vals);
    var yMax = niceMax(max > 0 ? max : 1);
    var slot = innerW / series.length;
    var barW = Math.max(4, slot * 0.62);

    var sb = [];
    var ticks = opts.gridTicks + 1;
    for (i = 0; i <= ticks; i++) {
      var yv = (yMax * i) / ticks;
      var y = m.top + innerH * (1 - i / ticks);
      sb.push('<line' + attr('x1', m.left) + attr('y1', round(y, 2)) + attr('x2', m.left + innerW) +
        attr('y2', round(y, 2)) + attr('stroke', opts.baselineColor) + attr('stroke-width', 1) + '/>');
      sb.push('<text' + attr('x', m.left - 8) + attr('y', round(y + 4, 2)) + attr('text-anchor', 'end') +
        attr('font-size', opts.fontSize - 2) + attr('fill', opts.axisColor) + '>' +
        esc(fmtShort(yv, opts.decimals)) + '</text>');
    }

    for (i = 0; i < series.length; i++) {
      var v = series[i].value;
      var bh = innerH * (v / yMax);
      var x = m.left + slot * i + (slot - barW) / 2;
      var y = m.top + innerH - bh;
      var col = v < opts.threshold && opts.threshold ? opts.negativeColor : opts.colors[i % opts.colors.length];
      sb.push('<rect' + attr('x', round(x, 2)) + attr('y', round(y, 2)) + attr('width', round(barW, 2)) +
        attr('height', round(bh, 2)) + attr('rx', 3) + attr('fill', col) + '/>');
      sb.push('<text' + attr('x', round(x + barW / 2, 2)) + attr('y', round(y - 8, 2)) + attr('text-anchor', 'middle') +
        attr('font-size', opts.fontSize - 2) + attr('font-weight', 700) + attr('fill', '#1c2b3a') + '>' +
        esc(fmtFull(v, opts.decimals)) + '</text>');
      sb.push('<text' + attr('x', round(x + barW / 2, 2)) + attr('y', m.top + innerH + 18) + attr('text-anchor', 'middle') +
        attr('font-size', opts.fontSize - 2) + attr('fill', opts.axisColor) + '>' + esc(labels[i]) + '</text>');
    }

    return chartWrap(sb.join(''), opts);
  }

  // ---------- 环形图 ----------
  function pieChart(series, opts) {
    opts = extend(extend({}, DEFAULTS), opts || {});
    var total = 0;
    var i;
    for (i = 0; i < series.length; i++) total += series[i].value;
    if (total <= 0) total = 1;

    var size = Math.min(opts.width, opts.height) - 60;
    var legendW = 200;
    var cx = (opts.width - legendW) / 2;
    var cy = opts.height / 2;
    var r = opts.radius || size / 2;
    var sw = Math.max(16, r * 0.42);

    var sb = [];
    var start = -Math.PI / 2;
    for (i = 0; i < series.length; i++) {
      var frac = series[i].value / total;
      var end = start + frac * 2 * Math.PI;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + r * Math.cos(start);
      var y1 = cy + r * Math.sin(start);
      var x2 = cx + r * Math.cos(end);
      var y2 = cy + r * Math.sin(end);
      var col = opts.colors[i % opts.colors.length];
      var arc = 'M' + x1.toFixed(2) + ' ' + y1.toFixed(2) +
        ' A' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 ' + large + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2);
      sb.push('<path' + attr('d', arc) + attr('fill', 'none') + attr('stroke', col) +
        attr('stroke-width', sw) + attr('stroke-linecap', 'butt') + '/>');
      start = end;
    }

    var legendX = cx + r + 24;
    var legendY = cy - (series.length * 22) / 2;
    for (i = 0; i < series.length; i++) {
      var lc = opts.colors[i % opts.colors.length];
      var pct = ((series[i].value / total) * 100).toFixed(1);
      sb.push('<rect' + attr('x', legendX) + attr('y', legendY + i * 22) + attr('width', 12) + attr('height', 12) +
        attr('rx', 3) + attr('fill', lc) + '/>');
      sb.push('<text' + attr('x', legendX + 18) + attr('y', legendY + i * 22 + 10) + attr('font-size', opts.fontSize - 1) +
        attr('fill', '#1c2b3a') + '>' + esc(seriesLabel(series[i])) + ' ' +
        esc(fmtFull(series[i].value, opts.decimals)) + '（' + esc(pct) + '%）</text>');
    }

    return chartWrap(sb.join(''), opts);
  }

  // ---------- 包裹 SVG ----------
  function chartWrap(inner, opts) {
    var s = [];
    s.push('<svg' + attr('xmlns', SVGNS) + attr('viewBox', '0 0 ' + opts.width + ' ' + opts.height) +
      attr('role', 'img') + attr('aria-label', opts.label || '') + '>');
    s.push(inner);
    s.push('</svg>');
    return s.join('');
  }

  window.CHART = {
    lineChart: lineChart,
    barChart: barChart,
    pieChart: pieChart
  };
})();