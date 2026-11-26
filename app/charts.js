window.USCharts = (function () {
  const COLORS = {
    navy: '#12294a',
    accent: '#c8102e',
    blue: '#2f6fb0',
    gold: '#e4a11b',
    green: '#177245',
    muted: '#8a94a1'
  };

  function esc(v) {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function niceTicks(min, max, count) {
    if (min === max) { min = min - 1; max = max + 1; }
    const span = max - min;
    const step0 = span / (count - 1);
    const mag = Math.pow(10, Math.floor(Math.log(step0) / Math.LN10));
    const norm = step0 / mag;
    let step;
    if (norm < 1.5) step = 1;
    else if (norm < 3) step = 2;
    else if (norm < 7) step = 5;
    else step = 10;
    step *= mag;
    const start = Math.ceil(min / step) * step;
    const ticks = [];
    for (let v = start; v <= max + 1e-9; v += step) ticks.push(round(v));
    return ticks;
  }

  function round(v) {
    return Math.round(v * 10000) / 10000;
  }

  function lineChart(data, opts) {
    opts = opts || {};
    const W = 720, H = 300;
    const padL = 58, padR = 16, padT = 14, padB = 34;
    const iw = W - padL - padR, ih = H - padT - padB;
    const vals = data.map(function (d) { return d.value; });
    const labels = data.map(function (d) { return String(d.label); });
    let min = Math.min.apply(null, vals);
    let max = Math.max.apply(null, vals);
    if (min > 0) min = 0;
    if (max === min) max = min + 1;
    const padPct = (max - min) * 0.08;
    max = max + padPct; min = min - padPct;
    const ticks = niceTicks(min, max, 6);
    const x = function (i) {
      return padL + (data.length === 1 ? iw / 2 : i * iw / (data.length - 1));
    };
    const y = function (v) {
      return padT + ih - (v - min) / (max - min) * ih;
    };

    let grid = '';
    ticks.forEach(function (t) {
      const gy = y(t);
      grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) +
        '" y2="' + gy + '" stroke="#e6e9ee" stroke-width="1"/>';
      grid += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="#5b6774">' +
        (opts.fmtTick ? opts.fmtTick(t) : fmtNum(t)) + '</text>';
    });

    let dots = '';
    let lastV = null;
    data.forEach(function (d, i) {
      const cx = x(i), cy = y(d.value);
      dots += '<circle cx="' + cx + '" cy="' + cy + '" r="3.4" fill="#fff" stroke="' +
        (opts.color || COLORS.navy) + '" stroke-width="2"/>';
      if (i % Math.ceil(data.length / 14) === 0 || i === data.length - 1) {
        dots += '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle" font-size="10" fill="#5b6774">' +
          esc(labels[i]) + '</text>';
      }
      if (lastV !== null) {
        dots += '<text x="' + cx + '" y="' + (cy - 8) + '" text-anchor="middle" font-size="10" fill="' +
          (opts.color || COLORS.navy) + '" font-weight="600">' + (opts.fmtVal ? opts.fmtVal(d.value) : fmtNum(d.value)) + '</text>';
      }
      lastV = d.value;
    });

    let path = '';
    data.forEach(function (d, i) {
      path += (i === 0 ? 'M' : ' L') + x(i).toFixed(1) + ' ' + y(d.value).toFixed(1);
    });

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" xmlns="http://www.w3.org/2000/svg">' +
      grid +
      '<path d="' + path + '" fill="none" stroke="' + (opts.color || COLORS.navy) +
      '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots + '</svg>';
  }

  function barChart(data, opts) {
    opts = opts || {};
    const W = 720, H = 300;
    const padL = 58, padR = 16, padT = 14, padB = 34;
    const iw = W - padL - padR, ih = H - padT - padB;
    const vals = data.map(function (d) { return d.value; });
    const labels = data.map(function (d) { return String(d.label); });
    let min = 0;
    let max = Math.max.apply(null, vals);
    if (max === min) max = min + 1;
    max = max + (max - min) * 0.08;
    const ticks = niceTicks(min, max, 6);
    const y = function (v) { return padT + ih - (v - min) / (max - min) * ih; };
    const n = data.length;
    const slot = iw / n;
    const bw = Math.min(46, slot * 0.6);

    let grid = '';
    ticks.forEach(function (t) {
      const gy = y(t);
      grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) +
        '" y2="' + gy + '" stroke="#e6e9ee" stroke-width="1"/>';
      grid += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="#5b6774">' +
        (opts.fmtTick ? opts.fmtTick(t) : fmtNum(t)) + '</text>';
    });

    let bars = '';
    data.forEach(function (d, i) {
      const bx = padL + i * slot + (slot - bw) / 2;
      const by = y(d.value);
      const bh = padT + ih - by;
      const color = opts.color ? (opts.color[i] || COLORS.navy) : COLORS.navy;
      bars += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' +
        Math.max(bh, 0) + '" fill="' + color + '" rx="2"/>';
      bars += '<text x="' + (bx + bw / 2) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="10" fill="#5b6774">' +
        esc(labels[i]) + '</text>';
      if (i % 3 === 0) {
        bars += '<text x="' + (bx + bw / 2) + '" y="' + (by - 5) + '" text-anchor="middle" font-size="10" fill="' +
          color + '" font-weight="600">' + (opts.fmtVal ? opts.fmtVal(d.value) : fmtNum(d.value)) + '</text>';
      }
    });

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" xmlns="http://www.w3.org/2000/svg">' +
      grid + bars + '</svg>';
  }

  function donut(data, opts) {
    opts = opts || {};
    const size = 260;
    const cx = size / 2, cy = size / 2, R = 96, inner = 56;
    const total = data.reduce(function (s, d) { return s + d.value; }, 0);
    const palette = [COLORS.navy, COLORS.blue, COLORS.accent, COLORS.gold, COLORS.green, COLORS.muted, '#7a4a9b', '#3a8f8f', '#c77d2a', '#9b6a2a'];
    let acc = 0;
    let segs = '';
    let i = 0;
    data.forEach(function (d) {
      const frac = d.value / total;
      const a0 = acc * Math.PI * 2 - Math.PI / 2;
      const a1 = (acc + frac) * Math.PI * 2 - Math.PI / 2;
      const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0);
      const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
      const large = frac > 0.5 ? 1 : 0;
      const innerX0 = cx + inner * Math.cos(a1), innerY0 = cy + inner * Math.sin(a1);
      const innerX1 = cx + inner * Math.cos(a0), innerY1 = cy + inner * Math.sin(a0);
      const color = palette[i % palette.length];
      const path = 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
        ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) +
        ' L' + innerX0.toFixed(2) + ' ' + innerY0.toFixed(2) +
        ' A' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + innerX1.toFixed(2) + ' ' + innerY1.toFixed(2) + ' Z';
      segs += '<path d="' + path + '" fill="' + color + '"/>';
      acc += frac;
      i++;
    });

    let legend = '<ul class="donut-legend">';
    data.forEach(function (d, k) {
      const pct = (d.value / total * 100).toFixed(1);
      legend += '<li><span class="swatch" style="background:' + palette[k % palette.length] + '"></span>' +
        esc(d.label) + ' <b>' + pct + '%</b></li>';
    });
    legend += '</ul>';

    return '<div class="donut-flex"><svg viewBox="0 0 ' + size + ' ' + size + '" role="img" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + inner + '" fill="#f4f6f8"/>' +
      segs + '</svg>' + legend + '</div>';
  }

  function fmtNum(v) {
    if (typeof v !== 'number') return String(v);
    if (Math.abs(v) >= 1000) return v.toLocaleString('en-US', { maximumFractionDigits: 0 });
    return String(Math.round(v * 100) / 100);
  }

  function fmtB(v) {
    return '$' + v.toFixed(2);
  }

  function fmtT(v) {
    return '$' + v.toFixed(3);
  }

  function fmtPct(v) {
    return v.toFixed(1) + '%';
  }

  function multiline(lines, fmtVal) {
    const W = 720, H = 300;
    const padL = 58, padR = 16, padT = 16, padB = 34;
    const iw = W - padL - padR, ih = H - padT - padB;
    const all = lines.reduce(function (a, l) { return a.concat(l.data); }, []);
    const vals = all.map(function (d) { return d.value; });
    let min = Math.min.apply(null, vals);
    let max = Math.max.apply(null, vals);
    if (min > 0) min = 0;
    if (max === min) max = min + 1;
    const padPct = (max - min) * 0.08;
    max += padPct; min -= padPct;
    const ticks = niceTicks(min, max, 6);
    const n = lines[0].data.length;
    const x = function (i) { return padL + (n === 1 ? iw / 2 : i * iw / (n - 1)); };
    const y = function (v) { return padT + ih - (v - min) / (max - min) * ih; };

    let grid = '';
    ticks.forEach(function (t) {
      const gy = y(t);
      grid += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="#e6e9ee" stroke-width="1"/>';
      grid += '<text x="' + (padL - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="#5b6774">' + (fmtVal ? fmtVal(t) : fmtNum(t)) + '</text>';
    });

    let series = '';
    lines.forEach(function (l) {
      let path = '';
      l.data.forEach(function (d, i) {
        path += (i === 0 ? 'M' : ' L') + x(i).toFixed(1) + ' ' + y(d.value).toFixed(1);
      });
      series += '<path d="' + path + '" fill="none" stroke="' + l.color + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
      l.data.forEach(function (d, i) {
        series += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(d.value).toFixed(1) + '" r="3" fill="#fff" stroke="' + l.color + '" stroke-width="2"/>';
      });
    });

    let legend = '<div class="chart-legend">';
    lines.forEach(function (l) {
      legend += '<span><span class="swatch" style="background:' + l.color + '"></span>' + l.label + '</span>';
    });
    legend += '</div>';

    lines[0].data.forEach(function (d, i) {
      if (i % Math.ceil(n / 14) === 0 || i === n - 1) {
        series += '<text x="' + x(i) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="#5b6774">' + esc(d.label) + '</text>';
      }
    });

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" xmlns="http://www.w3.org/2000/svg">' + grid + series + '</svg>' + legend;
  }

  return {
    COLORS: COLORS,
    lineChart: lineChart,
    barChart: barChart,
    donut: donut,
    multiline: multiline,
    fmtNum: fmtNum,
    fmtB: fmtB,
    fmtT: fmtT,
    fmtPct: fmtPct,
    esc: esc
  };
})();