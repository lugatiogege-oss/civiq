// CIVIQ — HTML for each page. Every value is escaped before it
// goes into the page; every figure carries its source and year next to it.
//
// V2 (premium-visual-v2): editorial data-journalism layout, built from
// the 5303b66 baseline (not from V1). The hero is a light asymmetric
// spread — the giant population figure on the left, a "The country in
// brief" rail on the right — and the Overview's focal point is a real
// geographic SVG map of the 18 regions (boundaries: OCHA COD-AB by
// NAMRIA/PSA, via faeldon/philippines-json-maps; see app/phmap.js).
// The KPI cards are a ruled index, not a card grid; charts are figures
// with captions. No number here is new: everything comes from data.js.

import {
  META, kpis, populationTrend, gdpNominal, gdpGrowth, gniPerCapita,
  gdpPerCapita, povertyTrend, unemploymentTrend, underemploymentTrend,
  inflationTrend, lifeExpTrend, hdiTrend, regions as regionList, regionTotals,
  regionalInflation, ageBands5, ageFacts, economy as economyData, society as societyData,
  highlights, sources as sourceBlocks, methodology,
} from './data.js';
import { barChart, lineChart, hbarChart, sparkline, pyramidChart, fmtNum, fmtInt, metricColor } from './charts.js';
import { PH_REGIONS, MAP_VIEWBOX, ISLAND_LABELS, SCALE_BAR, NORTH_ARROW } from './phmap.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function srcTag(source) {
  return `<span class="src">Source: ${esc(source)}</span>`;
}

// ---- Geographic map (the site's signature device, V2) ----
// One SVG path per region, coloured by the selected metric. The Regions
// page uses the same map; the Overview adds a ranked list beside it.
// NIR has no HDI value (modelled geography predates the 2024 region):
// it renders grey and is labelled "No data".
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

// Top 5 regions by the selected metric (HDI skips NIR — no value).
export function rankListHtml(metric) {
  const rows = [...regionList]
    .filter((r) => GEO_METRICS[metric].valueOf(r) !== null)
    .sort((a, b) => GEO_METRICS[metric].valueOf(b) - GEO_METRICS[metric].valueOf(a))
    .slice(0, 5);
  return rows
    .map(
      (r, i) => `<li class="rank-item"><span class="rank-num">${i + 1}</span><span class="rank-name">${esc(r.name)}</span><span class="rank-value">${GEO_METRICS[metric].format(GEO_METRICS[metric].valueOf(r))}</span></li>`,
    )
    .join('');
}

function geoMapSvg(metric = 'population') {
  const [lo, hi] = geoRanges()[metric];
  const paths = PH_REGIONS.map((r) => {
    const region = regionList.find((x) => x.code === r.code);
    const v = GEO_METRICS[metric].valueOf(region);
    const { bg } = metricColor(metric, v, lo, hi);
    const title = `${region.name} — ${GEO_METRICS[metric].format(v)} (${GEO_METRICS[metric].label})`;
    return `<path class="geo-region" data-code="${esc(r.code)}" d="${r.d}" fill="${bg}" fill-rule="evenodd"><title>${esc(title)}</title></path>`;
  }).join('');
  const labels = PH_REGIONS.map((r) => {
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
  }).join('');
  const islands = ISLAND_LABELS.map(
    (l) => `<text class="geo-island" x="${l.x}" y="${l.y}" text-anchor="middle">${esc(l.text)}</text>`,
  ).join('');
  const scale = `<g class="geo-scale" aria-hidden="true">
    <line x1="${SCALE_BAR.x}" y1="${SCALE_BAR.y}" x2="${SCALE_BAR.x + SCALE_BAR.units}" y2="${SCALE_BAR.y}" />
    <line x1="${SCALE_BAR.x}" y1="${SCALE_BAR.y - 7}" x2="${SCALE_BAR.x}" y2="${SCALE_BAR.y + 7}" />
    <line x1="${SCALE_BAR.x + SCALE_BAR.units}" y1="${SCALE_BAR.y - 7}" x2="${SCALE_BAR.x + SCALE_BAR.units}" y2="${SCALE_BAR.y + 7}" />
    <text x="${SCALE_BAR.x}" y="${SCALE_BAR.y - 14}">0</text>
    <text x="${SCALE_BAR.x + SCALE_BAR.units}" y="${SCALE_BAR.y - 14}" text-anchor="end">500 km</text>
  </g>`;
  const north = `<g class="geo-north" aria-hidden="true">
    <text x="${NORTH_ARROW.x}" y="${NORTH_ARROW.y}" text-anchor="middle">N</text>
    <text x="${NORTH_ARROW.x}" y="${NORTH_ARROW.y + 34}" text-anchor="middle">↑</text>
  </g>`;
  return `<svg class="geo-map" viewBox="${MAP_VIEWBOX}" role="img" aria-label="Map of the Philippines, coloured by ${esc(GEO_METRICS[metric].label)}">${islands}${paths}${labels}${scale}${north}</svg>`;
}

// The map section, as a vertical spread: controls on top, the map centred
// at a readable width, the ranked list as a five-column strip below.
// (A side-by-side layout left half the right column empty — the
// archipelago is far taller than any sidebar.) The Regions page reuses it
// without the ranked list — its table sits below instead.
function geoMapSection(withRank) {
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
    ${withRank ? `<ol class="rank-list" id="geo-rank-list">${rankListHtml('population')}</ol><p class="map-more"><a href="#/regions">See all 18 regions →</a></p>` : ''}
    <p class="src" id="geo-metric-source">${GEO_METRICS.population.source}</p>
  </div>
</section>`;
}

// ---- Shared pieces ----
// A chart as an editorial figure: title, subtitle, the chart, a caption
// line carrying the source. `tabs` adds the Line/Bars switch (Economy).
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

function kicker(num, text) {
  return `<p class="kicker"><span class="kicker-num">${esc(num)}</span> ${esc(text)}</p>`;
}

// One KPI as a ruled index row: number, big value + label, trend +
// detail + sparkline + source. (V1 fix carried over: trend texts already
// start with their arrow, so the arrow is not prepended twice.)
const sparkSeries = {
  population: populationTrend.map((d) => ({ label: String(d.year), value: d.value })),
  gdpNominal: gdpNominal.map((d) => ({ label: String(d.year), value: d.value })),
  growth: gdpGrowth.map((d) => ({ label: String(d.year), value: d.value })),
  gniPerCapita: gniPerCapita.map((d) => ({ label: String(d.year), value: d.value })),
  poverty: povertyTrend.map((d) => ({ label: String(d.year), value: d.value })),
  unemployment: unemploymentTrend.map((d) => ({ label: String(d.year), value: d.value })),
  inflation: inflationTrend.map((d) => ({ label: String(d.year), value: d.value })),
  hdi: hdiTrend.map((d) => ({ label: String(d.year), value: d.value })),
};

function kpiRow(k, i) {
  const t = k.trend;
  const arrow = t.arrow && !t.text.startsWith(t.arrow) ? `${t.arrow} ` : '';
  const trendCls = t.tone === 'good' ? 'trend-good' : t.tone === 'bad' ? 'trend-bad' : 'trend-flat';
  const sparkHtml = k.spark
    ? `<span class="index-spark">${sparkline(sparkSeries[k.spark])}</span>`
    : '';
  return `<a class="index-item" href="${k.href}">
  <span class="index-num">${String(i + 1).padStart(2, '0')}</span>
  <span class="index-main">
    <span class="index-value">${esc(k.value)}</span>
    <span class="index-label">${esc(k.label)}</span>
  </span>
  <span class="index-side">
    <span class="index-trend ${trendCls}">${esc(arrow)}${esc(t.text)}</span>
    <span class="index-detail">${esc(k.detail)}</span>
    ${sparkHtml}
    ${srcTag(k.source)}
  </span>
</a>`;
}

// ---- Overview (#/) ----
export function home() {
  const popLine = lineChart(
    populationTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: 'm' },
  );
  const growthBars = barChart(
    gdpGrowth.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%' },
  );
  const index = kpis.map(kpiRow).join('');
  const news = highlights
    .map(
      (h, i) => `<article class="finding">
  <span class="finding-num">${String(i + 1).padStart(2, '0')}</span>
  <div><h3>${esc(h.title)}</h3>
  <p>${esc(h.text)}</p>
  ${srcTag(h.source)}</div>
</article>`,
    )
    .join('');
  return `<section class="hero">
  <div class="hero-main">
    <p class="eyebrow">National statistics · Philippines</p>
    <h1>The Philippines in numbers</h1>
    <p class="hero-figure">112,729,484<span> people</span></p>
    <p class="hero-standfirst">1 July 2024 Census — up 3.69 million from 2020, growing 0.80% a year.</p>
    <p class="hero-note">Data 2023–2025 · Sources: PSA, World Bank, UNDP</p>
  </div>
  <aside class="hero-rail" aria-label="The country in brief">
    <h2>The country in brief</h2>
    <dl class="brief-index">
      <div class="brief-row"><dt>GDP <span class="brief-year">2024</span></dt><dd>$461.7B</dd></div>
      <div class="brief-row"><dt>Growth <span class="brief-year">2024</span></dt><dd>5.7%</dd></div>
      <div class="brief-row"><dt>Poverty <span class="brief-year">2025</span></dt><dd>9.7%</dd></div>
      <div class="brief-row"><dt>HDI <span class="brief-year">2023</span></dt><dd>0.720</dd></div>
    </dl>
    <p class="rail-note">Every number below comes from an official source, with the source and year printed next to it.</p>
  </aside>
</section>
<section class="map-feature" aria-label="The archipelago">
  <div class="section-head">
    ${kicker('01', 'The archipelago')}
    <h2>18 regions, 82 provinces, 7,641 islands</h2>
    <p class="lede">One country, stretched across the sea — from Batanes in the north to Tawi-Tawi in the south. Colour the map by population, by poverty among families, or by modelled human development.</p>
  </div>
  ${geoMapSection(true)}
</section>
<section class="charts-feature" aria-label="The story in charts">
  <div class="section-head">
    ${kicker('02', 'The story in charts')}
    <h2>A country still growing</h2>
  </div>
  <div class="figure-grid">
${plainFigure('Population by census', 'Millions, census counts — 2010, 2015, 2020, 2024', popLine, 'PSA, 2024 Census (Ref. 2025-258)')}
${plainFigure('GDP growth', 'Percent, real, year on year — 2020 is the pandemic contraction', growthBars, 'PSA, 2019–2025')}
  </div>
</section>
<section class="indicators" aria-label="Key indicators">
  <div class="section-head">
    ${kicker('03', 'Eight numbers that matter')}
    <h2>The indicators, at a glance</h2>
  </div>
  <div class="index-grid">${index}</div>
</section>
<section class="findings" aria-label="Key findings">
  <div class="section-head">
    ${kicker('04', 'What the numbers say')}
    <h2>Key findings</h2>
  </div>
  <div class="finding-list">${news}</div>
</section>
<p class="page-note">All figures use their own reference year. <button type="button" class="btn btn-ghost" id="csv-download">Download the data (CSV)</button> See <a href="#/sources">Sources &amp; Methodology</a> for the full list and how to read the data.</p>`;
}

// ---- Economy (#/economy) ----
export function economy() {
  const growthLine = lineChart(
    gdpGrowth.map((d) => ({ label: String(d.year), value: d.value })),
    {},
  );
  const growthBars = barChart(
    gdpGrowth.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%' },
  );
  const gdpLine = lineChart(
    gdpNominal.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: 'B' },
  );
  const gniLine = lineChart(
    gniPerCapita.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '' },
  );
  const inflLine = lineChart(
    inflationTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%' },
  );
  const regInflRows = regionalInflation
    .map((ri) => {
      const r = regionList.find((x) => x.code === ri.code);
      return `<tr><td>${esc(r.name)}</td><td class="num">${fmtNum(ri.value, 1)}%</td></tr>`;
    })
    .join('');
  return `<header class="page-head">
  ${kicker('National accounts', 'PSA · World Bank')}
  <h1>Economy</h1>
  <p class="lede">GDP of $461.7 billion in 2024 ($487.1 billion in 2025), growth of 5.7% easing to 4.4%, and inflation down to a 1.7% annual average in 2025 — before surging to 7.8% in October 2026.</p>
</header>
<section class="headline-strip" aria-label="Headline figures">
  <div class="headline"><span class="headline-label">GDP, 2024</span><span class="headline-value">$461.7B</span><span class="headline-note">Nominal, current US$ — $487.1B in 2025</span></div>
  <div class="headline"><span class="headline-label">Growth, 2025</span><span class="headline-value">4.4%</span><span class="headline-note">Real, year on year — 5.7% in 2024</span></div>
  <div class="headline"><span class="headline-label">Inflation, Oct 2026</span><span class="headline-value">7.8%</span><span class="headline-note">Year on year — 2025 average was 1.7%</span></div>
</section>
${figureCard('growth', 'GDP growth, 2019–2025', 'Percent, real, year on year — 2020 fell 9.5% in the pandemic', [{ label: 'Line', view: 'line' }, { label: 'Bars', view: 'bars' }], `<div data-pane="line">${growthLine}</div><div data-pane="bars" hidden>${growthBars}</div>`, 'PSA, 2019–2025')}
${plainFigure('GDP, nominal', 'Current US$ billions — the economy has grown every year except 2020', gdpLine, 'World Bank WDI (NY.GDP.MKTP.CD)')}
${plainFigure('GNI per capita', 'Atlas method, US$ — the Philippines crossed the upper-middle-income line on 1 July 2026', gniLine, 'World Bank WDI (NY.GNP.PCAP.CD) via PSA StatDev')}
<section class="stat-block">
  <h2>GDP per capita — two readings, labelled</h2>
  <p>GDP per capita depends on the population denominator. The World Bank divides by its mid-year estimate (115,843,670 for 2024); the IMF by about 113.2 million. Neither uses the census count (112,729,484).</p>
  <table class="table">
    <thead><tr><th>Source</th><th class="num">2024</th><th class="num">2025</th></tr></thead>
    <tbody>
      <tr><td>World Bank</td><td class="num">$${fmtInt(economyData.gdp.perCapitaWB2024)}</td><td class="num">$${fmtInt(economyData.gdp.perCapitaWB2025)}</td></tr>
      <tr><td>IMF</td><td class="num">$${fmtInt(economyData.gdp.perCapitaIMF2024)}</td><td class="num">—</td></tr>
    </tbody>
  </table>
  ${srcTag('World Bank WDI; IMF via Destatis')}
</section>
${plainFigure('Inflation', 'Consumer prices, annual average percent — 2025 was the calmest year since 2019', inflLine, 'World Bank WDI (PSA CPI); PSA StatDev confirms 2024: 3.2%, 2025: 1.7%')}
<section class="stat-block callout">
  <h2>Inflation is surging again — October 2026</h2>
  <p class="big-stat">${fmtNum(economyData.inflation.latestMonthly.value, 1)}% <span>year on year, October 2026 (September: ${fmtNum(economyData.inflation.latestMonthly.prevMonth, 1)}%; October 2025: ${fmtNum(economyData.inflation.latestMonthly.yearAgo, 1)}%)</span></p>
  <p>Transport drove the jump (+${fmtNum(economyData.inflation.transport, 1)}%). Core inflation was ${fmtNum(economyData.inflation.core, 1)}%, food ${fmtNum(economyData.inflation.food, 1)}%. The year-to-date average for January–October 2026 is ${fmtNum(economyData.inflation.ytdAvg2026, 1)}%.</p>
  ${srcTag(economyData.inflation.source)}
</section>
<section class="stat-block">
  <h2>Inflation by region, October 2026</h2>
  <p>Year on year, percent. Verified for 12 of the 18 regions — the other six are not shown, not estimated.</p>
  <table class="table">
    <thead><tr><th>Region</th><th class="num">Oct 2026</th></tr></thead>
    <tbody>${regInflRows}</tbody>
  </table>
  ${srcTag('PSA, Summary Inflation Report, October 2026 (Ref. 2026-351) and PSA regional releases')}
  <p class="page-note">Not yet verified: Zamboanga Peninsula, Northern Mindanao, Davao Region, SOCCSKSARGEN, Caraga, BARMM.</p>
</section>
<section class="stat-block">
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
    { unit: '%' },
  );
  const unempLine = lineChart(
    unemploymentTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%' },
  );
  const underLine = lineChart(
    underemploymentTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%' },
  );
  const lifeLine = lineChart(
    lifeExpTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '' },
  );
  const pyramid = pyramidChart(ageBands5);
  const ageRows = ageFacts
    .map(
      (f) => `<li><span class="fact-label">${esc(f.label)}</span><span class="fact-value">${esc(f.value)}</span>${f.note ? `<span class="fact-note">${esc(f.note)}</span>` : ''}${srcTag(f.source)}</li>`,
    )
    .join('');
  return `<header class="page-head">
  ${kicker('People & well-being', 'PSA · UNDP')}
  <h1>Society</h1>
  <p class="lede">Poverty at its lowest on record (9.7%), unemployment at 4.2%, HDI at 0.720 — and a population whose median age rose to 27.7 years.</p>
</header>
<section class="stat-block lead-stat">
  <h2>Poverty</h2>
  <p class="big-stat">${fmtNum(s.poverty.rate2025, 1)}% <span>of the population, 2025 — ${esc(s.poverty.people2025)} people</span></p>
  <p>Down from ${fmtNum(s.poverty.rate2023, 1)}% (${esc(s.poverty.people2023)}) in 2023. Among families, poverty was ${fmtNum(s.poverty.families2025, 1)}% in 2025 (2023: ${fmtNum(s.poverty.families2023, 1)}%). The annual per-capita poverty threshold in 2025 was ${esc(s.poverty.threshold2025)}.</p>
  ${srcTag(s.poverty.source)}
</section>
${plainFigure('Poverty trend', 'Poverty incidence among the population, percent — the 2021 rise is the pandemic', povLine, 'PSA, FIES 2015–2025')}
<section class="stat-block">
  <h2>Unemployment</h2>
  <p class="big-stat">${fmtNum(s.labour.unemployment2025.rate, 1)}% <span>2025 — ${esc(s.labour.unemployment2025.people)} unemployed, of a ${esc(s.labour.labourForce2025)} labour force</span></p>
  <p>In 2024 the rate was ${fmtNum(s.labour.unemployment2024.rate, 1)}% (${esc(s.labour.unemployment2024.people)} unemployed). Underemployment was ${fmtNum(s.labour.underemployment2025.rate, 1)}% in 2025 (${esc(s.labour.underemployment2025.people)} underemployed) — unchanged from 2024.</p>
  ${srcTag(s.labour.source)}
</section>
${plainFigure('Unemployment trend', 'Percent of labour force, annual averages — the 2020 spike is the pandemic', unempLine, 'PSA, Labour Force Survey')}
${plainFigure('Underemployment trend', 'Percent of employed, annual averages — 2024 is 11.9%, not the 13.3% misprinted in PSA StatDev', underLine, 'PSA, Labour Force Survey')}
<section class="stat-block">
  <h2>Human Development Index</h2>
  <p class="big-stat">${fmtNum(s.hdi.value, 3)} <span>${esc(s.hdi.category)} — rank ${esc(s.hdi.rank)}, up from ${fmtNum(s.hdi.prev, 3)} in ${s.hdi.prevYear} (revised)</span></p>
  ${srcTag(s.hdi.source)}
</section>
<section class="stat-block">
  <h2>Life expectancy</h2>
  <p class="big-stat">${fmtNum(s.lifeExpectancy.total2024, 1)} <span>years at birth, 2024 — female ${fmtNum(s.lifeExpectancy.female2024, 1)}, male ${fmtNum(s.lifeExpectancy.male2024, 1)}</span></p>
  <p>In 2023 it was ${fmtNum(s.lifeExpectancy.total2023, 1)} years (female ${fmtNum(s.lifeExpectancy.female2023, 1)}, male ${fmtNum(s.lifeExpectancy.male2023, 1)}). The 2021 dip to 66.7 years is the COVID-19 mortality shock.</p>
  ${srcTag(s.lifeExpectancy.source)}
</section>
${plainFigure('Life expectancy trend', 'Years at birth, total population', lifeLine, 'World Bank WDI (UN World Population Prospects 2024)')}
<section class="stat-block">
  <h2>Population pyramid, 2024</h2>
  <p>Household population by five-year age group and sex, millions — 17 bands. The base is wide (0–4: 8.88 million) and the top is narrow (80+: 1.13 million); women outnumber men from age 55 up. The median age is 27.7 years.</p>
  <div class="chart-body">${pyramid}</div>
  ${srcTag('PSA, Age and Sex Distribution in the Philippine Population (2024 Census), Ref. 2026-229, Table 2 (via PSA OpenSTAT table 0201A6DPAG0.px)')}
</section>
<section class="stat-block">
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
  return `<header class="page-head">
  ${kicker('The archipelago', '18 regions')}
  <h1>Regions</h1>
  <p class="lede">18 regions, 82 provinces. CALABARZON is the most populous (16.93 million); Bicol has the highest poverty among families (16.8%); Metro Manila the lowest (0.6%).</p>
</header>
<div class="section-head">
  ${kicker('01', 'The map')}
  <h2>One country, eighteen regions</h2>
</div>
${geoMapSection(false)}
${plainFigure('Population by region', 'Millions, 2024 Census — CALABARZON, Metro Manila and Central Luzon hold 39% of the country', hbars, 'PSA, 2024 Census (Ref. 2026-214, Table 3)')}
<section class="stat-block">
  <div class="table-tools">
    <label>Search regions <input id="region-search" type="search" placeholder="e.g. Visayas" autocomplete="off"></label>
    <span class="table-count" id="region-count">${regionList.length} regions</span>
  </div>
  <div class="table-wrap">
  <table class="table sortable" id="region-table">
    <thead><tr><th data-sort-key="rank">#</th><th data-sort-key="name">Region</th><th class="num" data-sort-key="population">Population</th><th class="num" data-sort-key="share">Share</th><th class="num" data-sort-key="poverty">Poverty 2025 (families)</th><th class="num" data-sort-key="povertyPop">Poverty 2025 (population)</th><th class="num">Poverty 2023 (families)</th><th class="num" data-sort-key="hdi">HDI 2023*</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  </div>
  ${srcTag('PSA, 2024 Census; PSA, 2025 FIES; Global Data Lab subnational HDI 2023 (modelled)')}
  <p class="page-note">* HDI is Global Data Lab modelled data (2023), not UNDP official data. Negros Island Region has no value — the region was created in 2024. (r) = 2023 figure revised after Sulu province moved from BARMM to Region IX in 2025. Poverty is shown in two series, both from the 2025 FIES: among families (the map metric; national 6.4%) and among the population (national 9.7%). Population incidence is higher in every region because poor families are larger on average.</p>
</section>`;
}

// ---- Sources (#/sources) ----
export function sources() {
  const blocks = sourceBlocks
    .map(
      (s, i) => `<section class="source-entry">
  <span class="source-num">${String(i + 1).padStart(2, '0')}</span>
  <div><h2>${esc(s.name)}</h2>
  <p>${esc(s.what)}</p>
  <ul>${s.refs.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>
</section>`,
    )
    .join('');
  const notes = methodology.map((m) => `<li>${esc(m)}</li>`).join('');
  return `<header class="page-head">
  ${kicker('Provenance', 'Every figure traced')}
  <h1>Sources &amp; Methodology</h1>
  <p class="lede">Every figure on this site can be traced to its official publication. Below is the source for each group of figures, and how we read the data.</p>
</header>
${blocks}
<section class="stat-block">
  <h2>How to read this data</h2>
  <ol class="method">${notes}</ol>
</section>
<p class="page-note"><button type="button" class="btn" id="csv-download">Download the data (CSV)</button></p>
<p class="page-note">${esc(META.siteName)} is not an official PSA site and is not affiliated with the government. The figures here are quoted from the official publications listed above.</p>`;
}

export function missing() {
  return `<h1>Page not found</h1>
<p>There is nothing at this address. <a href="#/">Back to Overview</a>.</p>`;
}
