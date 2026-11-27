// CIVIQ — HTML for each page. Every value is escaped before it
// goes into the page; every figure carries its source and year next to it.
//
// V3 (premium-visual-v3): dark-navy dashboard after the owner's own
// design. The Overview is a hero (flag + headline + inline stat strip +
// drawn dusk skyline, waving flag and map silhouette) over two rows of
// ivory cards. The other pages keep their baseline content in the same
// dark-navy + ivory-card system. The 18-region map is a real geographic
// SVG (OCHA COD-AB boundaries via faeldon/philippines-json-maps; see
// app/phmap.js), not the baseline tile grid.
//
// Corrections to the owner's reference image (all verified against
// data.js — see the V3 report): GDP growth 2021 is 5.7% (not 6.5%) and
// 2023 is 5.5% (not 5.6%); the regions top 5 is a true population
// ranking (CALABARZON first) with shares computed from the 2024 Census;
// Western Visayas is 4.3% (not 5.1%) and is not in the top 5; the
// population trend shows census years only (2010/2015/2020/2024) — the
// reference's 2021–2023 points (110.9/112.1/112.6m) match no official
// series. No number here is new: everything comes from data.js.

import {
  META, populationTrend, gdpNominal, gdpGrowth, gniPerCapita,
  gdpPerCapita, povertyTrend, unemploymentTrend, underemploymentTrend,
  inflationTrend, lifeExpTrend, hdiTrend, regions as regionList, regionTotals,
  regionalInflation, ageBands5, ageFacts, economy as economyData, society as societyData,
  sources as sourceBlocks, methodology,
} from './data.js';
import { barChart, lineChart, hbarChart, pyramidChart, fmtNum, fmtInt, metricColor } from './charts.js';
import { PH_REGIONS, MAP_VIEWBOX, ISLAND_LABELS, SCALE_BAR, NORTH_ARROW } from './phmap.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function srcTag(source) {
  return `<span class="src">Source: ${esc(source)}</span>`;
}

// ---- Philippine flag, drawn (no photo, no external asset) ----
// Flag on a 200×100 viewBox (1:2): blue band over red, white equilateral
// triangle at the hoist, golden sun (8 rays) at the triangle's centroid
// and three five-pointed stars at the triangle's corners.
function starPoints(cx, cy, rO, rI) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? rO : rI;
    const a = ((-90 + i * 36) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

function sunRays(cx, cy, rInner, rOuter) {
  let out = '';
  for (let k = 0; k < 8; k++) {
    const a = (k * 45 * Math.PI) / 180;
    const base = 0.16;
    const x1 = cx + rInner * Math.cos(a - base), y1 = cy + rInner * Math.sin(a - base);
    const x2 = cx + rInner * Math.cos(a + base), y2 = cy + rInner * Math.sin(a + base);
    const x3 = cx + rOuter * Math.cos(a), y3 = cy + rOuter * Math.sin(a);
    out += `<polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}" fill="#fcd116"/>`;
  }
  return out;
}

function phFlagInner() {
  return `<rect x="0" y="0" width="200" height="50" fill="#0038a8"/><rect x="0" y="50" width="200" height="50" fill="#ce1126"/><polygon points="0,0 0,100 86.6,50" fill="#ffffff"/>${sunRays(28.9, 50, 10, 19)}<circle cx="28.9" cy="50" r="10" fill="#fcd116"/><polygon points="${starPoints(20, 20, 7, 2.9)}" fill="#fcd116"/><polygon points="${starPoints(20, 80, 7, 2.9)}" fill="#fcd116"/><polygon points="${starPoints(72, 50, 7, 2.9)}" fill="#fcd116"/>`;
}

// ---- Hero art: dusk skyline + waving flag + map silhouette, all drawn ----
// viewBox 640×460. The map silhouette reuses the real region geometry
// (phmap.js), white-filled, inside a ring at top right. The skyline is
// two hand-built layers of buildings with a few lit windows; the flag
// flies from a pole in front of it, its fly edge clipped to a wave.
function heroArtSvg() {
  const silhouette = PH_REGIONS.map(
    (r) => `<path d="${r.d}" fill="#ffffff" stroke="#ffffff" stroke-width="6" fill-rule="evenodd"/>`,
  ).join('');
  const backSkyline = [
    [0, 340, 46, 90], [46, 300, 38, 130], [84, 360, 30, 70], [114, 320, 52, 110],
    [166, 350, 40, 80], [206, 290, 60, 140], [266, 335, 34, 95], [300, 310, 48, 120],
    [348, 345, 56, 85], [404, 305, 40, 125], [444, 330, 52, 100], [496, 290, 44, 140],
    [540, 340, 38, 90], [578, 315, 62, 115],
  ].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
  const frontSkyline = [
    [20, 370, 70, 60], [90, 335, 50, 95], [140, 360, 64, 70], [204, 320, 44, 110],
    [248, 375, 80, 55], [328, 330, 52, 100], [380, 355, 46, 75], [426, 310, 70, 120],
    [496, 350, 58, 80], [554, 335, 86, 95],
  ].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
  const windows = [
    [30, 385], [48, 400], [100, 350], [118, 370], [160, 375], [215, 335], [230, 360],
    [270, 390], [300, 385], [340, 345], [360, 365], [395, 370], [440, 325], [460, 350],
    [480, 380], [510, 365], [530, 380], [570, 350], [600, 365], [620, 385],
  ].map(([x, y]) => `<rect x="${x}" y="${y}" width="4" height="5" fill="#f4b400" opacity="0.85"/>`).join('');
  const stars = [
    [40, 30, 1.2], [90, 70, 1], [150, 40, 1.4], [210, 90, 1], [260, 35, 1.2],
    [330, 60, 1], [380, 25, 1.3], [430, 80, 1], [470, 45, 1.1], [540, 30, 1],
    [590, 70, 1.2], [610, 20, 1], [120, 110, 1], [250, 120, 1], [360, 130, 1],
  ].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity="0.7"/>`).join('');
  return `<svg viewBox="0 0 640 460" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Dusk skyline of Manila Bay with the Philippine flag and a map of the country">
  <defs>
    <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1a33"/><stop offset="0.35" stop-color="#1b2a4a"/>
      <stop offset="0.6" stop-color="#4a3550"/><stop offset="0.82" stop-color="#b25a3a"/>
      <stop offset="1" stop-color="#e08a4a"/>
    </linearGradient>
    <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d1f3d"/><stop offset="1" stop-color="#081426"/>
    </linearGradient>
    <clipPath id="flagWave"><path d="M0,0 H188 Q200,25 188,50 Q200,75 188,100 H0 Z"/></clipPath>
  </defs>
  <rect x="0" y="0" width="640" height="460" fill="url(#duskSky)"/>
  ${stars}
  <g fill="#1c2f55">${backSkyline}</g>
  <line x1="140" y1="320" x2="140" y2="288" stroke="#1c2f55" stroke-width="3"/>
  <line x1="424" y1="305" x2="424" y2="272" stroke="#1c2f55" stroke-width="3"/>
  <g fill="#060d1d">${frontSkyline}</g>
  <line x1="461" y1="310" x2="461" y2="282" stroke="#060d1d" stroke-width="3"/>
  ${windows}
  <rect x="0" y="430" width="640" height="30" fill="url(#seaGrad)"/>
  <line x1="60" y1="440" x2="180" y2="440" stroke="#f4b400" stroke-width="1.5" opacity="0.25"/>
  <line x1="420" y1="448" x2="560" y2="448" stroke="#f4b400" stroke-width="1.5" opacity="0.2"/>
  <circle cx="510" cy="105" r="75" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.55)" stroke-width="1.5"/>
  <g transform="translate(468,35) scale(0.0817)">${silhouette}</g>
  <line x1="300" y1="190" x2="300" y2="430" stroke="#cfd8e6" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="300" cy="186" r="5" fill="#f4b400"/>
  <g transform="translate(300,200)" clip-path="url(#flagWave)"><g transform="scale(1.1,1.1)">${phFlagInner()}</g></g>
</svg>`;
}

// ---- Geographic map (the site's signature device, V3) ----
// One SVG path per region, coloured by the selected metric. NIR has no
// HDI value (modelled geography predates the 2024 region): it renders
// grey and is labelled "No data".
export const GEO_METRICS = {
  population: {
    label: 'Population (2024 Census)',
    source: 'Source: PSA, 2024 Census of Population (1 July 2024)',
    format: (v) => `${(v / 1000000).toFixed(2)}m`,
    valueOf: (r) => r.population,
  },
  poverty: {
    label: 'Poverty incidence among families, 2025 (%)',
    source: 'Source: PSA, 2025 FIES — poverty incidence among families, %',
    format: (v) => `${v.toFixed(1)}%`,
    valueOf: (r) => r.povertyFam2025,
  },
  hdi: {
    label: 'Human Development Index, 2023 (Global Data Lab, modelled)',
    source: 'Source: Global Data Lab subnational HDI v10.x, 2023 (modelled, not UNDP official). NIR: no data — region created 2024.',
    format: (v) => (v === null ? 'no data' : v.toFixed(3)),
    valueOf: (r) => r.hdi,
  },
};

function geoRanges() {
  return {
    population: [Math.min(...regionList.map((r) => r.population)), Math.max(...regionList.map((r) => r.population))],
    poverty: [Math.min(...regionList.map((r) => r.povertyFam2025)), Math.max(...regionList.map((r) => r.povertyFam2025))],
    hdi: [
      Math.min(...regionList.filter((r) => r.hdi !== null).map((r) => r.hdi)),
      Math.max(...regionList.filter((r) => r.hdi !== null).map((r) => r.hdi)),
    ],
  };
}

// Legend: five colour stops across the metric's range, with the value at
// each stop, plus a grey "No data" swatch for HDI.
export function mapLegend(metric) {
  const [lo, hi] = geoRanges()[metric];
  const fmt = GEO_METRICS[metric].format;
  const stops = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const v = lo + (hi - lo) * t;
      const { bg } = metricColor(metric, v, lo, hi);
      return `<span class="legend-stop"><span class="swatch" style="background:${bg}"></span>${fmt(v)}</span>`;
    })
    .join('');
  const nodata = metric === 'hdi'
    ? `<span class="legend-stop"><span class="swatch swatch-nodata"></span>No data (NIR)</span>`
    : '';
  return `<div class="map-legend" id="geo-legend">${stops}${nodata}</div>`;
}

// Short display name for the ranked table: codes for the short-code
// regions, otherwise the name without its " Region" suffix.
const SHORT_CODE = { NCR: 'NCR', CAR: 'CAR', BARMM: 'BARMM', NIR: 'NIR' };
function shortName(r) {
  return SHORT_CODE[r.code] || r.name.replace(/ Region$/, '');
}

// Top 5 regions by the selected metric (HDI skips NIR — no value).
// The table shows the metric value and the population, so the share
// column is computed, never copied from the reference image.
export function rankTableHtml(metric) {
  const rows = [...regionList]
    .filter((r) => GEO_METRICS[metric].valueOf(r) !== null)
    .sort((a, b) => GEO_METRICS[metric].valueOf(b) - GEO_METRICS[metric].valueOf(a))
    .slice(0, 5);
  return rows
    .map((r, i) => {
      const share = ((r.population / regionTotals.residentPopulation) * 100).toFixed(1);
      const metricCell = metric === 'population'
        ? `${share}%`
        : GEO_METRICS[metric].format(GEO_METRICS[metric].valueOf(r));
      return `<tr><td><span class="rank-num">${i + 1}</span></td><td class="rank-name">${esc(shortName(r))}</td><td class="num">${metricCell}</td><td class="num">${(r.population / 1000000).toFixed(1)}m</td></tr>`;
    })
    .join('');
}

export const RANK_METRIC_HEAD = { population: 'Share', poverty: 'Poverty', hdi: 'HDI' };

function geoMapSvg(metric = 'population', { labels = true } = {}) {
  const [lo, hi] = geoRanges()[metric];
  const paths = PH_REGIONS.map((r) => {
    const region = regionList.find((x) => x.code === r.code);
    const v = GEO_METRICS[metric].valueOf(region);
    const { bg } = metricColor(metric, v, lo, hi);
    const title = `${region.name} — ${GEO_METRICS[metric].format(v)} (${GEO_METRICS[metric].label})`;
    return `<path class="geo-region" data-code="${esc(r.code)}" d="${r.d}" fill="${bg}" fill-rule="evenodd"><title>${esc(title)}</title></path>`;
  }).join('');
  const labelSvg = labels ? PH_REGIONS.map((r) => {
    const region = regionList.find((x) => x.code === r.code);
    const v = GEO_METRICS[metric].valueOf(region);
    const { bg, fg } = metricColor(metric, v, lo, hi);
    // NCR's label sits in Manila Bay (paper), not on the region: ink text.
    const isNcr = r.code === 'NCR';
    const fill = isNcr ? '#1a2332' : fg;
    const halo = isNcr ? '#faf7f0' : bg;
    const leader = r.leader
      ? `<line class="geo-leader" x1="${r.leader[0]}" y1="${r.leader[1]}" x2="${r.leader[2]}" y2="${r.leader[3]}" />`
      : '';
    return `${leader}<text class="geo-label" data-code="${esc(r.code)}" x="${r.labelX}" y="${r.labelY}" fill="${fill}" stroke="${halo}">${esc(r.code)}</text>`;
  }).join('') : '';
  const islands = labels ? ISLAND_LABELS.map(
    (l) => `<text class="geo-island" x="${l.x}" y="${l.y}" text-anchor="middle">${esc(l.text)}</text>`,
  ).join('') : '';
  const scale = labels ? `<g class="geo-scale" aria-hidden="true">
    <line x1="${SCALE_BAR.x}" y1="${SCALE_BAR.y}" x2="${SCALE_BAR.x + SCALE_BAR.units}" y2="${SCALE_BAR.y}" />
    <line x1="${SCALE_BAR.x}" y1="${SCALE_BAR.y - 7}" x2="${SCALE_BAR.x}" y2="${SCALE_BAR.y + 7}" />
    <line x1="${SCALE_BAR.x + SCALE_BAR.units}" y1="${SCALE_BAR.y - 7}" x2="${SCALE_BAR.x + SCALE_BAR.units}" y2="${SCALE_BAR.y + 7}" />
    <text x="${SCALE_BAR.x}" y="${SCALE_BAR.y - 14}">0</text>
    <text x="${SCALE_BAR.x + SCALE_BAR.units}" y="${SCALE_BAR.y - 14}" text-anchor="end">500 km</text>
  </g>` : '';
  const north = labels ? `<g class="geo-north" aria-hidden="true">
    <text x="${NORTH_ARROW.x}" y="${NORTH_ARROW.y}" text-anchor="middle">N</text>
    <text x="${NORTH_ARROW.x}" y="${NORTH_ARROW.y + 34}" text-anchor="middle">↑</text>
  </g>` : '';
  return `<svg class="geo-map" viewBox="${MAP_VIEWBOX}" role="img" aria-label="Map of the Philippines, coloured by ${esc(GEO_METRICS[metric].label)}">${islands}${paths}${labelSvg}${scale}${north}</svg>`;
}

// The map section for the Regions page: controls on top, the map centred,
// the source line below. (The Overview card uses its own compact layout.)
function geoMapSection() {
  return `<section class="map-section" aria-label="The archipelago">
  <div class="map-controls">
    <div class="tabs map-tabs" role="tablist">
      <button type="button" class="tab active" data-metric="population" aria-pressed="true">Population</button>
      <button type="button" class="tab" data-metric="poverty" aria-pressed="false">Poverty (families)</button>
      <button type="button" class="tab" data-metric="hdi" aria-pressed="false">HDI (modelled)</button>
    </div>
    <p class="map-metric" id="geo-metric-label">${GEO_METRICS.population.label}</p>
    ${mapLegend('population')}
  </div>
  <div class="map-wrap" id="geo-map">${geoMapSvg('population')}</div>
  <div class="map-side">
    <p class="src" id="geo-metric-source">${GEO_METRICS.population.source}</p>
  </div>
</section>`;
}

// ---- Shared pieces ----
function figureCard(id, title, subtitle, tabs, body, source) {
  const tabHtml = tabs
    ? `<div class="tabs" role="tablist">${tabs
        .map((t, i) => `<button type="button" class="tab${i === 0 ? ' active' : ''}" data-chart="${id}" data-view="${t.view}" aria-pressed="${i === 0}">${esc(t.label)}</button>`)
        .join('')}</div>`
    : '';
  return `<figure class="figure chart-card" aria-label="${esc(title)}">
  <figcaption class="figure-head">
    <div><h2>${esc(title)}</h2><p class="card-sub">${esc(subtitle)}</p></div>
    ${tabHtml}
  </figcaption>
  <div class="chart-body" id="chart-${id}">${body}</div>
  ${srcTag(source)}
</figure>`;
}

function plainFigure(title, subtitle, body, source) {
  return `<figure class="figure">
  <figcaption class="figure-head"><div><h2>${esc(title)}</h2><p class="card-sub">${esc(subtitle)}</p></div></figcaption>
  <div class="chart-body">${body}</div>
  ${srcTag(source)}
</figure>`;
}

function pageHead(num, section, title, lede) {
  return `<header class="page-head"><p class="kicker"><span class="kicker-num">${esc(num)}</span>${esc(section)}</p><h1>${esc(title)}</h1><p class="lede">${esc(lede)}</p></header>`;
}

// ---- Overview (#/) ----
export function home() {
  const popLine = lineChart(
    populationTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: 'm', badgeLast: '112.7M' },
  );
  // Final PSA series: 2021 was 5.7% (not 6.5%) and 2023 was revised to
  // 5.5% (initial estimate 5.6%). 2025 is the latest and slowest year,
  // so its bar is red.
  const growthBars = barChart(
    gdpGrowth.filter((d) => d.year >= 2021).map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%', lastColor: '#c8102e', decimals: 1 },
  );
  const pyramid = pyramidChart(ageBands5);
  const inflMini = lineChart(
    inflationTrend.filter((d) => d.year >= 2021).map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%', color: '#c8102e', area: true, height: 150, decimals: 1 },
  );
  const insights = [
    {
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>',
      title: 'Strong Growth',
      body: 'The economy grew by 5.7% in 2024, showing resilience amid global challenges.',
    },
    {
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
      title: 'Declining Poverty',
      body: 'Poverty incidence fell to 9.7% in 2025, down from 15.5% in 2023.',
    },
    {
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/></svg>',
      title: 'High Human Development',
      body: 'HDI reached 0.720 in 2023, reflecting continued progress.',
    },
  ].map(
    (h) => `<div class="insight-item"><span class="insight-ic" aria-hidden="true">${h.icon}</span><div><h3 class="insight-title">${esc(h.title)}</h3><p class="insight-body">${esc(h.body)}</p></div></div>`,
  ).join('');
  const statIc = {
    population: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
    gdp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg>',
    growth: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>',
    poverty: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    hdi: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>',
  };
  return `<section class="hero" aria-label="The Philippines in numbers">
  <div class="hero-copy">
    <p class="hero-kicker"><svg class="hero-flag" viewBox="0 0 200 100" role="img" aria-label="Flag of the Philippines">${phFlagInner()}</svg> PHILIPPINES</p>
    <h1 class="hero-title">The Philippines<br><span class="gold">in Numbers</span></h1>
    <p class="hero-sub">A dynamic nation of 112.7 million people, driving growth across 18 regions in the heart of Southeast Asia.</p>
    <div class="stat-strip">
      <div class="stat-item"><span class="stat-ic" aria-hidden="true">${statIc.population}</span><span class="stat-label">Population</span><span class="stat-value">112,729,484</span><span class="stat-year">2024</span></div>
      <div class="stat-item"><span class="stat-ic" aria-hidden="true">${statIc.gdp}</span><span class="stat-label">GDP</span><span class="stat-value">$461.7B</span><span class="stat-year">2024</span></div>
      <div class="stat-item"><span class="stat-ic" aria-hidden="true">${statIc.growth}</span><span class="stat-label">Growth</span><span class="stat-value">5.7%</span><span class="stat-year">2024</span></div>
      <div class="stat-item"><span class="stat-ic" aria-hidden="true">${statIc.poverty}</span><span class="stat-label">Poverty</span><span class="stat-value">9.7%</span><span class="stat-year">2025</span></div>
      <div class="stat-item"><span class="stat-ic" aria-hidden="true">${statIc.hdi}</span><span class="stat-label">HDI</span><span class="stat-value">0.720</span><span class="stat-year">2023</span></div>
    </div>
  </div>
  <div class="hero-art" aria-hidden="true">${heroArtSvg()}</div>
</section>
<div class="dash-grid">
  <section class="card dash-card" aria-label="Population trend">
    <div class="card-head"><div><h2>Population Trend</h2><p class="card-sub">Millions, census counts — 2010, 2015, 2020, 2024</p></div><a class="card-link" href="#/society">View Details →</a></div>
    <div class="chart-body">${popLine}</div>
    <p class="card-foot">Census years only — the PSA counts the population at each census; there is no official annual count for 2021–2023.</p>
    ${srcTag('PSA, 2024 Census (Ref. 2025-258)')}
  </section>
  <section class="card dash-card" aria-label="GDP growth">
    <div class="card-head"><div><h2>GDP Growth</h2><p class="card-sub">Percent, real, year on year — 2025 is the slowest year since 2020</p></div><a class="card-link" href="#/economy">View Economy →</a></div>
    <div class="chart-body">${growthBars}</div>
    <p class="card-foot">Final PSA series: 2021 was 5.7% and 2023 was revised to 5.5% from the initial 5.6%.</p>
    ${srcTag('PSA, 2019–2025')}
  </section>
  <section class="card dash-card" aria-label="Key insights">
    <div class="card-head"><div><h2>Key Insights</h2><p class="card-sub">What the numbers say about the country</p></div><a class="card-link" href="#/society">View All →</a></div>
    ${insights}
    ${srcTag('PSA; World Bank; UNDP')}
  </section>
</div>
<div class="dash-grid dash-grid-wide">
  <section class="card dash-card" aria-label="Population pyramid">
    <div class="card-head"><div><h2>Population Pyramid</h2><p class="card-sub">Household population by five-year age group and sex, 2024 — millions</p></div><a class="card-link" href="#/society">View Details →</a></div>
    <div class="chart-body">${pyramid}</div>
    ${srcTag('PSA, Age and Sex Distribution (2024 Census), Ref. 2026-229, Table 2')}
  </section>
  <section class="card dash-card" aria-label="Regions of the Philippines">
    <div class="card-head"><div><h2>18 Regions of the Philippines</h2><p class="card-sub">The archipelago, coloured by the selected metric</p></div><a class="card-link" href="#/regions">Explore All Regions →</a></div>
    <div class="regions-card-body">
      <div class="regions-map" id="geo-map">${geoMapSvg('population', { labels: false })}</div>
      <div class="regions-side">
        <div class="tabs map-tabs" role="tablist">
          <button type="button" class="tab active" data-metric="population" aria-pressed="true">Population</button>
          <button type="button" class="tab" data-metric="poverty" aria-pressed="false">Poverty (families)</button>
          <button type="button" class="tab" data-metric="hdi" aria-pressed="false">HDI (modelled)</button>
        </div>
        <p class="map-metric" id="geo-metric-label">${GEO_METRICS.population.label}</p>
        <table class="rank-table" aria-label="Largest regions">
          <thead><tr><th>#</th><th>Region</th><th class="num" id="geo-rank-metric-head">Share</th><th class="num">Population</th></tr></thead>
          <tbody id="geo-rank-table">${rankTableHtml('population')}</tbody>
        </table>
        <p class="card-foot">18 regions • 112.7M people (2024)</p>
        <p class="src" id="geo-metric-source">${GEO_METRICS.population.source}</p>
      </div>
    </div>
  </section>
  <section class="card dash-card" aria-label="Economic highlights">
    <div class="card-head"><div><h2>Economic Highlights</h2><p class="card-sub">Income and prices at a glance</p></div><a class="card-link" href="#/economy">View Economy →</a></div>
    <div class="eh-row"><span class="eh-label">GNI per Capita</span><span class="eh-value">$4,470<span class="eh-year">2024</span></span></div>
    <div class="eh-row"><span class="eh-label">GDP per Capita</span><span class="eh-value">$3,985<span class="eh-year">2024</span></span></div>
    <div class="eh-row"><span class="eh-label">Inflation</span><span class="eh-value">1.7%<span class="eh-year">2025</span></span></div>
    <div class="mini-chart"><div class="chart-body">${inflMini}</div><p class="mini-cap">Inflation, annual average — 2021–2025</p></div>
    ${srcTag('World Bank WDI; PSA, CPI')}
  </section>
</div>
<p class="page-note"><span>Every figure shows its source and reference year. See <a href="#/sources">Sources &amp; Methodology</a> for the full list and how to read the data.</span><button type="button" class="btn" id="csv-download">Download the data (CSV)</button></p>`;
}

// ---- Economy (#/economy) ----
export function economy() {
  const growthLine = lineChart(
    gdpGrowth.map((d) => ({ label: String(d.year), value: d.value })),
    { decimals: 1 },
  );
  const growthBars = barChart(
    gdpGrowth.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%', decimals: 1 },
  );
  const gdpLine = lineChart(
    gdpNominal.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: 'B', decimals: 1 },
  );
  const gniLine = lineChart(
    gniPerCapita.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '', decimals: 0 },
  );
  const inflLine = lineChart(
    inflationTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%', decimals: 1 },
  );
  const regInflRows = regionalInflation
    .map((ri) => {
      const r = regionList.find((x) => x.code === ri.code);
      return `<tr><td>${esc(r.name)}</td><td class="num">${fmtNum(ri.value, 1)}%</td></tr>`;
    })
    .join('');
  return `${pageHead('02', 'Economy', 'Economy', 'GDP of $461.7 billion in 2024 ($487.1 billion in 2025), growth of 5.7% easing to 4.4%, and inflation down to a 1.7% annual average in 2025 — before surging to 7.8% in October 2026.')}
${figureCard('growth', 'GDP growth, 2019–2025', 'Percent, real, year on year — 2020 fell 9.5% in the pandemic', [{ label: 'Line', view: 'line' }, { label: 'Bars', view: 'bars' }], `<div data-pane="line">${growthLine}</div><div data-pane="bars" hidden>${growthBars}</div>`, 'PSA, 2019–2025')}
${plainFigure('GDP, nominal', 'Current US$ billions — the economy has grown every year except 2020', gdpLine, 'World Bank WDI (NY.GDP.MKTP.CD)')}
${plainFigure('GNI per capita', 'Atlas method, US$ — the Philippines crossed the upper-middle-income line on 1 July 2026', gniLine, 'World Bank WDI (NY.GNP.PCAP.CD) via PSA StatDev')}
<section class="card">
  <h2>GDP per capita — two readings, labelled</h2>
  <p>GDP per capita depends on the population denominator. The World Bank divides by its mid-year estimate (115,843,670 for 2024); the IMF by about 113.2 million. Neither uses the census count (112,729,484).</p>
  <table class="data-table">
    <thead><tr><th>Source</th><th class="num">2024</th><th class="num">2025</th></tr></thead>
    <tbody>
      <tr><td>World Bank</td><td class="num">$${fmtInt(economyData.gdp.perCapitaWB2024)}</td><td class="num">$${fmtInt(economyData.gdp.perCapitaWB2025)}</td></tr>
      <tr><td>IMF</td><td class="num">$${fmtInt(economyData.gdp.perCapitaIMF2024)}</td><td class="num">—</td></tr>
    </tbody>
  </table>
  ${srcTag('World Bank WDI; IMF via Destatis')}
</section>
${plainFigure('Inflation', 'Consumer prices, annual average percent — 2025 was the calmest year since 2019', inflLine, 'World Bank WDI (PSA CPI); PSA StatDev confirms 2024: 3.2%, 2025: 1.7%')}
<section class="card callout-card">
  <h2>Inflation is surging again — October 2026</h2>
  <p class="big-stat">${fmtNum(economyData.inflation.latestMonthly.value, 1)}% <span>year on year, October 2026 (September: ${fmtNum(economyData.inflation.latestMonthly.prevMonth, 1)}%; October 2025: ${fmtNum(economyData.inflation.latestMonthly.yearAgo, 1)}%)</span></p>
  <p>Transport drove the jump (+${fmtNum(economyData.inflation.transport, 1)}%). Core inflation was ${fmtNum(economyData.inflation.core, 1)}%, food ${fmtNum(economyData.inflation.food, 1)}%. The year-to-date average for January–October 2026 is ${fmtNum(economyData.inflation.ytdAvg2026, 1)}%.</p>
  ${srcTag(economyData.inflation.source)}
</section>
<section class="card">
  <h2>Inflation by region, October 2026</h2>
  <p>Year on year, percent. Verified for 12 of the 18 regions — the other six are not shown, not estimated.</p>
  <table class="data-table">
    <thead><tr><th>Region</th><th class="num">Oct 2026</th></tr></thead>
    <tbody>${regInflRows}</tbody>
  </table>
  ${srcTag('PSA, Summary Inflation Report, October 2026 (Ref. 2026-351) and PSA regional releases')}
  <p class="card-foot">Not yet verified: Zamboanga Peninsula, Northern Mindanao, Davao Region, SOCCSKSARGEN, Caraga, BARMM.</p>
</section>
<section class="card">
  <h2>External trade in goods, 2025</h2>
  <div class="trade-grid">
    <div class="trade-item"><span class="trade-label">Exports</span><span class="trade-value">$${fmtNum(economyData.trade.exports.value, 2)}B</span><span class="trade-note">+${fmtNum(economyData.trade.exports.change, 1)}% from 2024</span></div>
    <div class="trade-item"><span class="trade-label">Imports</span><span class="trade-value">$${fmtNum(economyData.trade.imports.value, 2)}B</span><span class="trade-note">+${fmtNum(economyData.trade.imports.change, 1)}% from 2024</span></div>
    <div class="trade-item"><span class="trade-label">Trade deficit</span><span class="trade-value">$${fmtNum(economyData.trade.deficit.value, 2)}B</span><span class="trade-note">${esc(economyData.trade.deficit.note)}</span></div>
  </div>
  <p>Total external trade in goods was $${fmtNum(economyData.trade.total.value, 2)} billion in 2025 (+${fmtNum(economyData.trade.total.change, 1)}%): 61.4% imports, 38.6% exports. Imports were the highest since 2022.</p>
  ${srcTag(economyData.trade.source)}
</section>`;
}

// ---- Society (#/society) ----
export function society() {
  const s = societyData;
  const povLine = lineChart(
    povertyTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%', decimals: 1 },
  );
  const unempLine = lineChart(
    unemploymentTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%', decimals: 1 },
  );
  const underLine = lineChart(
    underemploymentTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%', decimals: 1 },
  );
  const lifeLine = lineChart(
    lifeExpTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '', decimals: 1 },
  );
  const pyramid = pyramidChart(ageBands5);
  const ageRows = ageFacts
    .map(
      (f) => `<li><span class="fact-label">${esc(f.label)}</span><span class="fact-value">${esc(f.value)}</span>${f.note ? `<span class="fact-note">${esc(f.note)}</span>` : ''}${srcTag(f.source)}</li>`,
    )
    .join('');
  return `${pageHead('03', 'Society', 'Society', 'Poverty at its lowest on record (9.7%), unemployment at 4.2%, HDI at 0.720 — and a population whose median age rose to 27.7 years.')}
<section class="card">
  <h2>Poverty</h2>
  <p class="big-stat">${fmtNum(s.poverty.rate2025, 1)}% <span>of the population, 2025 — ${esc(s.poverty.people2025)} people</span></p>
  <p>Down from ${fmtNum(s.poverty.rate2023, 1)}% (${esc(s.poverty.people2023)}) in 2023. Among families, poverty was ${fmtNum(s.poverty.families2025, 1)}% in 2025 (2023: ${fmtNum(s.poverty.families2023, 1)}%). The annual per-capita poverty threshold in 2025 was ${esc(s.poverty.threshold2025)}.</p>
  ${srcTag(s.poverty.source)}
</section>
${plainFigure('Poverty trend', 'Poverty incidence among the population, percent — the 2021 rise is the pandemic', povLine, 'PSA, FIES 2015–2025')}
<section class="card">
  <h2>Unemployment</h2>
  <p class="big-stat">${fmtNum(s.labour.unemployment2025.rate, 1)}% <span>2025 — ${esc(s.labour.unemployment2025.people)} unemployed, of a ${esc(s.labour.labourForce2025)} labour force</span></p>
  <p>In 2024 the rate was ${fmtNum(s.labour.unemployment2024.rate, 1)}% (${esc(s.labour.unemployment2024.people)} unemployed). Underemployment was ${fmtNum(s.labour.underemployment2025.rate, 1)}% in 2025 (${esc(s.labour.underemployment2025.people)} underemployed) — unchanged from 2024.</p>
  ${srcTag(s.labour.source)}
</section>
${plainFigure('Unemployment trend', 'Percent of labour force, annual averages — the 2020 spike is the pandemic', unempLine, 'PSA, Labour Force Survey')}
${plainFigure('Underemployment trend', 'Percent of employed, annual averages — 2024 is 11.9%, not the 13.3% misprinted in PSA StatDev', underLine, 'PSA, Labour Force Survey')}
<section class="card">
  <h2>Human Development Index</h2>
  <p class="big-stat">${fmtNum(s.hdi.value, 3)} <span>${esc(s.hdi.category)} — rank ${esc(s.hdi.rank)}, up from ${fmtNum(s.hdi.prev, 3)} in ${s.hdi.prevYear} (revised)</span></p>
  ${srcTag(s.hdi.source)}
</section>
<section class="card">
  <h2>Life expectancy</h2>
  <p class="big-stat">${fmtNum(s.lifeExpectancy.total2024, 1)} <span>years at birth, 2024 — female ${fmtNum(s.lifeExpectancy.female2024, 1)}, male ${fmtNum(s.lifeExpectancy.male2024, 1)}</span></p>
  <p>In 2023 it was ${fmtNum(s.lifeExpectancy.total2023, 1)} years (female ${fmtNum(s.lifeExpectancy.female2023, 1)}, male ${fmtNum(s.lifeExpectancy.male2023, 1)}). The 2021 dip to 66.7 years is the COVID-19 mortality shock.</p>
  ${srcTag(s.lifeExpectancy.source)}
</section>
${plainFigure('Life expectancy trend', 'Years at birth, total population', lifeLine, 'World Bank WDI (UN World Population Prospects 2024)')}
<section class="card">
  <h2>Population pyramid, 2024</h2>
  <p>Household population by five-year age group and sex, millions — 17 bands. The base is wide (0–4: 8.88 million) and the top is narrow (80+: 1.13 million); women outnumber men from age 55 up. The median age is 27.7 years.</p>
  <div class="chart-body">${pyramid}</div>
  ${srcTag('PSA, Age and Sex Distribution in the Philippine Population (2024 Census), Ref. 2026-229, Table 2 (via PSA OpenSTAT table 0201A6DPAG0.px)')}
</section>
<section class="card">
  <h2>Key age facts</h2>
  <ul class="facts">${ageRows}</ul>
</section>`;
}

// ---- Regions (#/regions) ----
export function regions() {
  const byPop = [...regionList].sort((a, b) => b.population - a.population);
  const hbars = hbarChart(
    byPop.map((r) => ({ label: r.code, value: r.population / 1000000 })),
    { unit: 'm' },
  );
  const rows = byPop
    .map((r, i) => {
      const share = (r.population / regionTotals.residentPopulation) * 100;
      const hdi = r.hdi === null ? '—' : fmtNum(r.hdi, 3);
      const rev = r.revised2023 ? ' (r)' : '';
      return `<tr data-code="${esc(r.code)}"><td class="num">${i + 1}</td><td><strong>${esc(r.code)}</strong> — ${esc(r.name)}</td><td class="num">${fmtInt(r.population)}</td><td class="num">${fmtNum(share, 2)}%</td><td class="num">${fmtNum(r.povertyFam2025, 1)}%</td><td class="num">${fmtNum(r.povertyPop2025, 1)}%</td><td class="num">${fmtNum(r.povertyFam2023, 1)}%${rev}</td><td class="num">${hdi}</td></tr>`;
    })
    .join('');
  return `${pageHead('04', 'Regions', 'Regions', '18 regions, 82 provinces. CALABARZON is the most populous (16.93 million); Bicol has the highest poverty among families (16.8%); Metro Manila the lowest (0.6%).')}
${geoMapSection()}
${plainFigure('Population by region', 'Millions, 2024 Census — CALABARZON, Metro Manila and Central Luzon hold 39% of the country', hbars, 'PSA, 2024 Census (Ref. 2026-214, Table 3)')}
<section class="card">
  <div class="table-tools">
    <label>Search regions <input id="region-search" class="region-search" type="search" placeholder="e.g. Visayas" autocomplete="off"></label>
    <span class="table-count" id="region-count">${regionList.length} regions</span>
  </div>
  <div class="table-wrap">
  <table class="data-table sortable" id="region-table">
    <thead><tr><th data-sort-key="rank">#</th><th data-sort-key="name">Region</th><th class="num" data-sort-key="population">Population</th><th class="num" data-sort-key="share">Share</th><th class="num" data-sort-key="poverty">Poverty 2025 (families)</th><th class="num" data-sort-key="povertyPop">Poverty 2025 (population)</th><th class="num">Poverty 2023 (families)</th><th class="num" data-sort-key="hdi">HDI 2023*</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  </div>
  ${srcTag('PSA, 2024 Census; PSA, 2025 FIES; Global Data Lab subnational HDI 2023 (modelled)')}
  <p class="card-foot">* HDI is Global Data Lab modelled data (2023), not UNDP official data. Negros Island Region has no value — the region was created in 2024. (r) = 2023 figure revised after Sulu province moved from BARMM to Region IX in 2025. Poverty is shown in two series, both from the 2025 FIES: among families (the map metric; national 6.4%) and among the population (national 9.7%). Population incidence is higher in every region because poor families are larger on average.</p>
</section>`;
}

// ---- Sources (#/sources) ----
export function sources() {
  const blocks = sourceBlocks
    .map(
      (s) => `<section class="card source-block">
  <h2>${esc(s.name)}</h2>
  <p>${esc(s.what)}</p>
  <ul>${s.refs.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
</section>`,
    )
    .join('');
  const notes = methodology.map((m) => `<li>${esc(m)}</li>`).join('');
  return `${pageHead('05', 'Sources', 'Sources & Methodology', 'Every figure on this site can be traced to its official publication. Below is the source for each group of figures, and how we read the data.')}
<div class="sources-list">${blocks}</div>
<section class="card methodology">
  <h2>How to read this data</h2>
  <ol class="method">${notes}</ol>
</section>
<p class="page-note">Region boundaries: OCHA COD-AB by NAMRIA and PSA, via faeldon/philippines-json-maps (MIT). Sulu province sits in Region IX, not BARMM; Negros Island Region is its own region (RA 12000, 2024).</p>
<p class="page-note"><button type="button" class="btn" id="csv-download">Download the data (CSV)</button></p>
<p class="page-note">${esc(META.siteName)} is not an official PSA site and is not affiliated with the government. The figures here are quoted from the official publications listed above.</p>`;
}

export function missing() {
  return `<h1>Page not found</h1>
<p>There is nothing at this address. <a href="#/">Back to Overview</a>.</p>`;
}
