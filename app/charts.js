// CIVIQ — hand-rolled SVG charts. No libraries, no network: each
// function takes plain data and returns an SVG string the views drop into
// the page. Colours come from the site palette (deep navy, signal red,
// gold) — the Philippine flag colours, not the genre's green.

const NAVY = '#12294d';
const NAVY_DEEP = '#0a1a33';
const NAVY_SOFT = '#3a5a8c';
const NAVY_PALE = '#8ba3c7';
const RED = '#c8102e';
const GOLD = '#d4a017';
const GOLD_SOFT = '#e8c15a';

// US number formatting: comma thousands, period decimals.
// Rounds to the requested decimals first, then normalizes -0 (axis ticks
// like -0.437 round to "-0" at 0 decimals) so labels never read "-0".
export function fmtNum(n, decimals = 2) {
  const rounded = Number(Number(n).toFixed(decimals));
  const v = rounded === 0 ? 0 : rounded;
  return v.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// Full population / large counts with commas, no decimals.
export function fmtInt(n) {
  return Number(n).toLocaleString('en-US');
}

function svgOpen(width, height, label) {
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet">`;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Vertical bar chart. data: [{label, value}]. Negative values hang below
// the zero line; the zero line is drawn so a dip (e.g. 2020) reads clearly.
// opts.lastColor recolors the final bar (V3's GDP-growth card marks the
// latest year red); the default keeps the baseline gold last bar.
export function barChart(data, { width = 640, height = 300, unit = '', min = null, lastColor = GOLD, decimals = 2 } = {}) {
  const padL = 52, padR = 12, padT = 18, padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const values = data.map((d) => d.value);
  let lo = min !== null ? min : Math.min(0, ...values);
  let hi = Math.max(...values);
  if (hi === lo) hi = lo + 1;
  const y = (v) => padT + ((hi - v) / (hi - lo)) * plotH;
  const zeroY = y(0);
  const slot = plotW / data.length;
  const barW = Math.min(46, slot * 0.62);
  let out = svgOpen(width, height, 'Bar chart');
  // Gridlines: 4 steps between lo and hi.
  for (let i = 0; i <= 4; i++) {
    const v = lo + ((hi - lo) * i) / 4;
    const gy = y(v);
    out += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${width - padR}" y2="${gy.toFixed(1)}" stroke="#e2e5ea" stroke-width="1"/>`;
    out += `<text x="${padL - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6b7280">${fmtNum(v, 0)}${unit}</text>`;
  }
  out += `<line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${width - padR}" y2="${zeroY.toFixed(1)}" stroke="#8a94a6" stroke-width="1.5"/>`;
  data.forEach((d, i) => {
    const cx = padL + slot * i + slot / 2;
    const top = Math.min(y(d.value), zeroY);
    const h = Math.abs(zeroY - y(d.value));
    const color = d.value < 0 ? RED : i === data.length - 1 ? lastColor : NAVY;
    out += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${barW}" height="${Math.max(h, 1.5).toFixed(1)}" rx="3" fill="${color}"><title>${esc(d.label)}: ${fmtNum(d.value)}${unit}</title></rect>`;
    const labelY = d.value < 0 ? zeroY + h + 14 : top - 6;
    out += `<text x="${cx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#1a2332">${fmtNum(d.value, decimals)}${unit}</text>`;
    out += `<text x="${cx.toFixed(1)}" y="${height - 12}" text-anchor="middle" font-size="12" fill="#6b7280">${esc(d.label)}</text>`;
  });
  return `${out}</svg>`;
}

// Line chart with dots and value labels. data: [{label, value}].
// opts: color (line + dot colour, default navy), area (fill under the
// line with the colour at low opacity — the V3 inflation mini-chart),
// badgeLast (string: render the last point's value as a red pill with
// this text, for the V3 population-trend card).
export function lineChart(data, { width = 640, height = 300, unit = '%', color = NAVY, area = false, badgeLast = null, decimals = 2 } = {}) {
  const padL = 52, padR = 16, padT = 24, padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const values = data.map((d) => d.value);
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (lo === hi) hi = lo + 1;
  // Zoom to the data's own range (a series like 92–113 would read as a flat
  // line if the axis started at zero). Pad a little so labels never clip, and
  // draw the zero line only when the range actually crosses zero.
  const span = hi - lo;
  lo -= span * 0.12;
  hi += span * 0.18;
  const crossesZero = lo < 0 && hi > 0;
  const x = (i) => padL + (plotW * i) / (data.length - 1);
  const y = (v) => padT + ((hi - v) / (hi - lo)) * plotH;
  let out = svgOpen(width, height, 'Line chart');
  for (let i = 0; i <= 4; i++) {
    const v = lo + ((hi - lo) * i) / 4;
    const gy = y(v);
    out += `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${width - padR}" y2="${gy.toFixed(1)}" stroke="#e2e5ea" stroke-width="1"/>`;
    out += `<text x="${padL - 8}" y="${(gy + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#6b7280">${fmtNum(v, 0)}${unit}</text>`;
  }
  const zeroY = y(0);
  if (crossesZero) {
    out += `<line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${width - padR}" y2="${zeroY.toFixed(1)}" stroke="#8a94a6" stroke-width="1.5"/>`;
  }
  const points = data.map((d, i) => `${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  if (area) {
    const areaPts = `${padL},${y(lo).toFixed(1)} ${points} ${width - padR},${y(lo).toFixed(1)}`;
    out += `<polygon points="${areaPts}" fill="${color}" fill-opacity="0.10" />`;
  }
  out += `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  data.forEach((d, i) => {
    const negative = d.value < 0;
    out += `<circle cx="${x(i).toFixed(1)}" cy="${y(d.value).toFixed(1)}" r="4.5" fill="${negative ? RED : color}" stroke="#faf7f0" stroke-width="2"><title>${esc(d.label)}: ${fmtNum(d.value)}${unit}</title></circle>`;
    const labelY = negative ? y(d.value) + 18 : y(d.value) - 10;
    // First and last labels are anchored inward so they never overlap the
    // y-axis tick text (first point) or clip at the right edge (last point).
    const anchor = i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle';
    const labelX = i === 0 ? x(i) + 8 : i === data.length - 1 ? x(i) - 8 : x(i);
    if (badgeLast !== null && i === data.length - 1) {
      // Red pill with white text, centred on the last point above it.
      const bw = badgeLast.length * 8 + 20;
      const bx = Math.min(Math.max(x(i) - bw / 2, padL), width - padR - bw);
      out += `<rect x="${bx.toFixed(1)}" y="${(y(d.value) - 32).toFixed(1)}" width="${bw}" height="22" rx="11" fill="${RED}" /><text x="${(bx + bw / 2).toFixed(1)}" y="${(y(d.value) - 17).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">${esc(badgeLast)}</text>`;
    } else {
      out += `<text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}" font-size="12" font-weight="700" fill="#1a2332">${fmtNum(d.value, decimals)}${unit}</text>`;
    }
    out += `<text x="${x(i).toFixed(1)}" y="${height - 12}" text-anchor="middle" font-size="12" fill="#6b7280">${esc(d.label)}</text>`;
  });
  return `${out}</svg>`;
}

// Slim sparkline for KPI cards: a thin line with a dot on the last point,
// no axes, no labels — the card's trend line carries the words. data:
// [{label, value}]. Negative values are handled by scaling to the data's
// own range; the 2020 growth dip therefore reads as a real dip.
export function sparkline(data, { width = 220, height = 30 } = {}) {
  const padX = 3, padT = 5, padB = 5;
  const values = data.map((d) => d.value);
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (lo === hi) hi = lo + 1;
  const span = hi - lo;
  lo -= span * 0.15;
  hi += span * 0.15;
  const x = (i) => padX + ((width - padX * 2) * i) / Math.max(data.length - 1, 1);
  const y = (v) => padT + ((hi - v) / (hi - lo)) * (height - padT - padB);
  const points = data.map((d, i) => `${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  const last = data[data.length - 1];
  const lastNegative = last.value < 0;
  const color = lastNegative ? RED : NAVY;
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Trend ${esc(data[0].label)}–${esc(last.label)}" preserveAspectRatio="none"><polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(data.length - 1).toFixed(1)}" cy="${y(last.value).toFixed(1)}" r="3.5" fill="${color}"><title>${esc(last.label)}: ${fmtNum(last.value)}</title></circle></svg>`;
}

// Horizontal bar chart, best for ranked lists (regions). data:
// [{label, value}]. Bars scale to the largest value.
export function hbarChart(data, { width = 640, barH = 34, unit = 'm' } = {}) {
  const padL = 132;
  const padR = 64;
  const height = data.length * barH + 16;
  const max = Math.max(...data.map((d) => d.value));
  let out = svgOpen(width, height, 'Horizontal bar chart');
  data.forEach((d, i) => {
    const y = 8 + i * barH;
    const w = ((width - padL - padR) * d.value) / max;
    const color = i === 0 ? NAVY_DEEP : i < 3 ? NAVY : i < 5 ? NAVY_SOFT : NAVY_PALE;
    out += `<text x="${padL - 10}" y="${y + barH / 2 + 4}" text-anchor="end" font-size="13" fill="#1a2332">${esc(d.label)}</text>`;
    out += `<rect x="${padL}" y="${y + 6}" width="${Math.max(w, 2).toFixed(1)}" height="${barH - 14}" rx="3" fill="${color}"><title>${esc(d.label)}: ${fmtNum(d.value)}${unit}</title></rect>`;
    out += `<text x="${(padL + w + 8).toFixed(1)}" y="${y + barH / 2 + 4}" font-size="12" font-weight="700" fill="#1a2332">${fmtNum(d.value)}${unit}</text>`;
  });
  return `${out}</svg>`;
}

// ---- Tile-map colour scales ----
// Linear interpolation between two hex colours; t in [0, 1].
export function lerpColor(c1, c2, t) {
  const p = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(c1);
  const [r2, g2, b2] = p(c2);
  const mix = (a, b) => Math.round(a + (b - a) * t);
  return `#${[mix(r1, r2), mix(g1, g2), mix(b1, b2)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// Relative luminance (0–1) of a hex colour — picks a readable text colour.
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

// Background + foreground for one tile of the region map.
// metric: 'population' (navy), 'poverty' (red), 'hdi' (gold).
export function metricColor(metric, value, min, max) {
  if (value === null || value === undefined) return { bg: '#d7dce3', fg: '#6b7280' };
  const t = max === min ? 0.5 : Math.max(0, Math.min(1, (value - min) / (max - min)));
  const scales = {
    population: ['#dbe4f0', '#0a1a33'],
    poverty: ['#fde8e8', '#c8102e'],
    hdi: ['#f7ecd0', '#8a6d00'],
  };
  const [lo, hi] = scales[metric] || scales.population;
  const bg = lerpColor(lo, hi, t);
  return { bg, fg: luminance(bg) > 0.45 ? '#1a2332' : '#ffffff' };
}

// Population pyramid: mirrored horizontal bars, male left (navy),
// female right (red). data: [{label, male, female}] in millions, oldest
// band last (rendered top-down, youngest at the bottom). A centre gutter
// carries the band labels on the paper background, so no label ever sits
// on a coloured bar. Values are labelled on the outer ends.
export function pyramidChart(data, { width = 640, rowH = 30 } = {}) {
  const padL = 58, padR = 58;
  const centerX = width / 2;
  const gutter = 26;
  const halfW = centerX - padL - gutter;
  const height = data.length * rowH + 44;
  const max = Math.max(...data.flatMap((d) => [d.male, d.female]));
  let out = svgOpen(width, height, 'Population pyramid');
  out += `<text x="${(centerX - gutter / 2 - halfW / 2).toFixed(1)}" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="${NAVY}">MALE</text>`;
  out += `<text x="${(centerX + gutter / 2 + halfW / 2).toFixed(1)}" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="${RED}">FEMALE</text>`;
  data.forEach((d, i) => {
    const y = 28 + i * rowH;
    const mw = (halfW * d.male) / max;
    const fw = (halfW * d.female) / max;
    out += `<rect x="${(centerX - gutter - mw).toFixed(1)}" y="${y}" width="${Math.max(mw, 1).toFixed(1)}" height="${rowH - 8}" rx="2" fill="${NAVY}"><title>${esc(d.label)} male: ${fmtNum(d.male)}m</title></rect>`;
    out += `<rect x="${(centerX + gutter).toFixed(1)}" y="${y}" width="${Math.max(fw, 1).toFixed(1)}" height="${rowH - 8}" rx="2" fill="${RED}"><title>${esc(d.label)} female: ${fmtNum(d.female)}m</title></rect>`;
    out += `<text x="${(centerX - gutter - mw - 6).toFixed(1)}" y="${y + rowH / 2 - 1}" text-anchor="end" font-size="11" font-weight="700" fill="#1a2332">${fmtNum(d.male, 1)}</text>`;
    out += `<text x="${(centerX + gutter + fw + 6).toFixed(1)}" y="${y + rowH / 2 - 1}" font-size="11" font-weight="700" fill="#1a2332">${fmtNum(d.female, 1)}</text>`;
    out += `<text x="${centerX}" y="${y + rowH / 2 - 1}" text-anchor="middle" font-size="11" font-weight="700" fill="#1a2332">${esc(d.label)}</text>`;
  });
  return `${out}</svg>`;
}
