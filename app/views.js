// CIVIQ — HTML for each page. Every value is escaped before it
// goes into the page; every figure carries its source and year next to it.
// The tile map on Overview (preview) and Regions (full, with toggles)
// is the signature device: 18 tiles, one per region, north to south.

import {
  META, kpis, populationTrend, gdpNominal, gdpGrowth, gniPerCapita,
  gdpPerCapita, povertyTrend, unemploymentTrend, underemploymentTrend,
  inflationTrend, lifeExpTrend, hdiTrend, regions as regionList, regionTotals,
  regionalInflation, ageBands5, ageFacts, economy as economyData, society as societyData,
  highlights, sources as sourceBlocks, methodology,
} from './data.js';
import { barChart, lineChart, hbarChart, sparkline, pyramidChart, fmtNum, fmtInt, metricColor } from './charts.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function srcTag(source) {
  return `<span class="src">Source: ${esc(source)}</span>`;
}

// Tile grid order: north to south, three columns. The map is a grid, not
// a geographic outline — tiles are arranged north to south, not to scale.
const TILE_ORDER = ['CAR', 'I', 'II', 'III', 'NCR', 'IV-A', 'IV-B', 'V', 'VI', 'NIR', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'BARMM'];

function tileGrid(withNames) {
  const pops = regionList.map((r) => r.population);
  const lo = Math.min(...pops);
  const hi = Math.max(...pops);
  return TILE_ORDER.map((code) => {
    const r = regionList.find((x) => x.code === code);
    const { bg, fg } = metricColor('population', r.population, lo, hi);
    const value = `${(r.population / 1000000).toFixed(2)}m`;
    return `<div class="tile" data-code="${esc(r.code)}" style="background:${bg};color:${fg}">
  <span class="tile-code">${esc(r.code)}</span>
  <span class="tile-value">${value}</span>
  ${withNames ? `<span class="tile-name">${esc(r.name)}</span>` : ''}
</div>`;
  }).join('');
}

// One KPI card: label, big grotesque value, a bold trend line (arrow only
// where a verified change exists), one line of detail, and a slim
// sparkline at the foot drawn from a verified series. Every card has a
// trend signal — no card without one.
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

function kpiCard(k) {
  const t = k.trend;
  // Four trend texts in data.js already start with their own arrow
  // ("▼ 5.8 points from 2023") — do not prepend a second one.
  const arrow = t.arrow && !t.text.startsWith(t.arrow) ? `${t.arrow} ` : '';
  const trendCls = t.tone === 'good' ? 'trend-good' : t.tone === 'bad' ? 'trend-bad' : 'trend-flat';
  const trendHtml = `<span class="kpi-trend ${trendCls}">${esc(arrow)}${esc(t.text)}</span>`;
  const sparkHtml = k.spark
    ? `<span class="kpi-spark">${sparkline(sparkSeries[k.spark])}</span>`
    : '';
  return `<a class="kpi${k.id === 'population' ? ' kpi-lead' : ''}" href="${k.href}">
  <span class="kpi-label">${esc(k.label)}</span>
  <span class="kpi-value">${esc(k.value)}</span>
  ${trendHtml}
  <span class="kpi-detail">${esc(k.detail)}</span>
  ${sparkHtml}
  ${srcTag(k.source)}
</a>`;
}

function chartCard(id, title, subtitle, tabs, body, source) {
  const tabHtml = tabs
    .map((t, i) => `<button type="button" class="tab${i === 0 ? ' active' : ''}" data-chart="${id}" data-view="${t.view}" aria-pressed="${i === 0}">${esc(t.label)}</button>`)
    .join('');
  return `<section class="card chart-card" aria-label="${esc(title)}">
  <div class="card-head">
    <div><h2>${esc(title)}</h2><p class="card-sub">${esc(subtitle)}</p></div>
    <div class="tabs" role="tablist">${tabHtml}</div>
  </div>
  <div class="chart-body" id="chart-${id}">${body}</div>
  ${srcTag(source)}
</section>`;
}

function plainCard(title, subtitle, body, source) {
  return `<section class="card">
  <div class="card-head"><div><h2>${esc(title)}</h2><p class="card-sub">${esc(subtitle)}</p></div></div>
  <div class="chart-body">${body}</div>
  ${srcTag(source)}
</section>`;
}

// ---- Overview (#/) ----
export function home() {
  const cards = kpis.map(kpiCard).join('');
  const popLine = lineChart(
    populationTrend.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: 'm' },
  );
  const growthBars = barChart(
    gdpGrowth.map((d) => ({ label: String(d.year), value: d.value })),
    { unit: '%' },
  );
  const topByPop = [...regionList].sort((a, b) => b.population - a.population).slice(0, 5);
  const topRows = topByPop
    .map(
      (r, i) => `<li class="rank-item"><span class="rank-num">${i + 1}</span><span class="rank-name">${esc(r.name)}</span><span class="rank-value">${(r.population / 1000000).toFixed(2)}m</span></li>`,
    )
    .join('');
  const news = highlights
    .map(
      (h) => `<article class="highlight">
  <h3>${esc(h.title)}</h3>
  <p>${esc(h.text)}</p>
  ${srcTag(h.source)}
</article>`,
    )
    .join('');
  return `<section class="hero">
  <div class="hero-band">
    <p class="eyebrow">National statistics · Philippines</p>
    <h1>The Philippines in numbers</h1>
    <p class="hero-figure">112,729,484<span> people</span></p>
    <p class="hero-sub">1 July 2024 Census — up 3.69 million from 2020, growing 0.80% a year.</p>
    <div class="hero-stats">
      <div class="stat-tile"><span class="stat-label">GDP</span><span class="stat-year">2024</span><span class="stat-value">$461.7B</span></div>
      <div class="stat-tile"><span class="stat-label">Growth</span><span class="stat-year">2024</span><span class="stat-value">5.7%</span></div>
      <div class="stat-tile"><span class="stat-label">Poverty</span><span class="stat-year">2025</span><span class="stat-value">9.7%</span></div>
      <div class="stat-tile"><span class="stat-label">HDI</span><span class="stat-year">2023</span><span class="stat-value">0.720</span></div>
    </div>
    <p class="hero-note">Data 2023–2025 · Sources: PSA, World Bank, UNDP</p>
  </div>
  <div class="hero-map">
    <h2>18 regions, one archipelago</h2>
    <p class="card-sub">Population by region, 2024 Census — 7,641 islands</p>
    <div class="tile-grid">${tileGrid(false)}</div>
  </div>
</section>
<p class="lede">Every number below comes from an official source, with the source and year printed next to it.</p>
<div class="chart-row">
${plainCard('Population by census', 'Millions, census counts — 2010, 2015, 2020, 2024', popLine, 'PSA, 2024 Census (Ref. 2025-258)')}
${plainCard('GDP growth', 'Percent, real, year on year — 2020 is the pandemic contraction', growthBars, 'PSA, 2019–2025')}
<section class="card top-regions" aria-label="Top regions">
  <div class="card-head">
    <div><h2>Top 5 regions</h2><p class="card-sub" id="top-regions-sub">By population, 2024 Census</p></div>
    <div class="tabs" role="tablist">
      <button type="button" class="tab active" data-list-metric="population" aria-pressed="true">Population</button>
      <button type="button" class="tab" data-list-metric="poverty" aria-pressed="false">Poverty (families)</button>
    </div>
  </div>
  <ol class="rank-list" id="top-regions-list">${topRows}</ol>
  <span class="src">Source: PSA, 2024 Census; PSA, 2025 FIES</span>
  <p class="page-note">…and 13 more regions — see <a href="#/regions">Regions</a>.</p>
</section>
</div>
<section class="kpi-band" aria-label="Key indicators">
  <div class="kpi-band-head">
    <p class="kicker">Key indicators</p>
    <h2>Eight numbers that matter</h2>
    <p class="kpi-band-sub">Every card carries its source and year; the trend line is the verified change.</p>
  </div>
  <div class="kpi-grid">${cards}</div>
</section>
<section class="highlights" aria-label="Key findings">
  <h2>Key findings</h2>
  <div class="highlight-grid">${news}</div>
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
  return `<p class="kicker">National accounts · PSA &amp; World Bank</p>
<h1>Economy</h1>
<p class="lede">GDP of $461.7 billion in 2024 ($487.1 billion in 2025), growth of 5.7% easing to 4.4%, and inflation down to a 1.7% annual average in 2025 — before surging to 7.8% in October 2026.</p>
${chartCard('growth', 'GDP growth, 2019–2025', 'Percent, real, year on year — 2020 fell 9.5% in the pandemic', [{ label: 'Line', view: 'line' }, { label: 'Bars', view: 'bars' }], `<div data-pane="line">${growthLine}</div><div data-pane="bars" hidden>${growthBars}</div>`, 'PSA, 2019–2025')}
${plainCard('GDP, nominal', 'Current US$ billions — the economy has grown every year except 2020', gdpLine, 'World Bank WDI (NY.GDP.MKTP.CD)')}
${plainCard('GNI per capita', 'Atlas method, US$ — the Philippines crossed the upper-middle-income line on 1 July 2026', gniLine, 'World Bank WDI (NY.GNP.PCAP.CD) via PSA StatDev')}
<section class="card">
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
${plainCard('Inflation', 'Consumer prices, annual average percent — 2025 was the calmest year since 2019', inflLine, 'World Bank WDI (PSA CPI); PSA StatDev confirms 2024: 3.2%, 2025: 1.7%')}
<section class="card">
  <h2>Inflation is surging again — October 2026</h2>
  <p class="big-stat">${fmtNum(economyData.inflation.latestMonthly.value, 1)}% <span>year on year, October 2026 (September: ${fmtNum(economyData.inflation.latestMonthly.prevMonth, 1)}%; October 2025: ${fmtNum(economyData.inflation.latestMonthly.yearAgo, 1)}%)</span></p>
  <p>Transport drove the jump (+${fmtNum(economyData.inflation.transport, 1)}%). Core inflation was ${fmtNum(economyData.inflation.core, 1)}%, food ${fmtNum(economyData.inflation.food, 1)}%. The year-to-date average for January–October 2026 is ${fmtNum(economyData.inflation.ytdAvg2026, 1)}%.</p>
  ${srcTag(economyData.inflation.source)}
</section>
<section class="card">
  <h2>Inflation by region, October 2026</h2>
  <p>Year on year, percent. Verified for 12 of the 18 regions — the other six are not shown, not estimated.</p>
  <table class="table">
    <thead><tr><th>Region</th><th class="num">Oct 2026</th></tr></thead>
    <tbody>${regInflRows}</tbody>
  </table>
  ${srcTag('PSA, Summary Inflation Report, October 2026 (Ref. 2026-351) and PSA regional releases')}
  <p class="page-note">Not yet verified: Zamboanga Peninsula, Northern Mindanao, Davao Region, SOCCSKSARGEN, Caraga, BARMM.</p>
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
  return `<p class="kicker">People &amp; well-being · PSA, UNDP</p>
<h1>Society</h1>
<p class="lede">Poverty at its lowest on record (9.7%), unemployment at 4.2%, HDI at 0.720 — and a population whose median age rose to 27.7 years.</p>
<section class="card">
  <h2>Poverty</h2>
  <p class="big-stat">${fmtNum(s.poverty.rate2025, 1)}% <span>of the population, 2025 — ${esc(s.poverty.people2025)} people</span></p>
  <p>Down from ${fmtNum(s.poverty.rate2023, 1)}% (${esc(s.poverty.people2023)}) in 2023. Among families, poverty was ${fmtNum(s.poverty.families2025, 1)}% in 2025 (2023: ${fmtNum(s.poverty.families2023, 1)}%). The annual per-capita poverty threshold in 2025 was ${esc(s.poverty.threshold2025)}.</p>
  ${srcTag(s.poverty.source)}
</section>
${plainCard('Poverty trend', 'Poverty incidence among the population, percent — the 2021 rise is the pandemic', povLine, 'PSA, FIES 2015–2025')}
<section class="card">
  <h2>Unemployment</h2>
  <p class="big-stat">${fmtNum(s.labour.unemployment2025.rate, 1)}% <span>2025 — ${esc(s.labour.unemployment2025.people)} unemployed, of a ${esc(s.labour.labourForce2025)} labour force</span></p>
  <p>In 2024 the rate was ${fmtNum(s.labour.unemployment2024.rate, 1)}% (${esc(s.labour.unemployment2024.people)} unemployed). Underemployment was ${fmtNum(s.labour.underemployment2025.rate, 1)}% in 2025 (${esc(s.labour.underemployment2025.people)} underemployed) — unchanged from 2024.</p>
  ${srcTag(s.labour.source)}
</section>
${plainCard('Unemployment trend', 'Percent of labour force, annual averages — the 2020 spike is the pandemic', unempLine, 'PSA, Labour Force Survey')}
${plainCard('Underemployment trend', 'Percent of employed, annual averages — 2024 is 11.9%, not the 13.3% misprinted in PSA StatDev', underLine, 'PSA, Labour Force Survey')}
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
${plainCard('Life expectancy trend', 'Years at birth, total population', lifeLine, 'World Bank WDI (UN World Population Prospects 2024)')}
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
  return `<p class="kicker">The archipelago · 18 regions</p>
<h1>Regions</h1>
<p class="lede">18 regions, 82 provinces. CALABARZON is the most populous (16.93 million); Bicol has the highest poverty among families (16.8%); Metro Manila the lowest (0.6%).</p>
<section class="card" aria-label="Region tile map">
  <div class="card-head">
    <div><h2>The archipelago, one tile per region</h2><p class="card-sub" id="tile-metric-label">Population (2024 Census)</p></div>
    <div class="tabs" role="tablist">
      <button type="button" class="tab active" data-metric="population" aria-pressed="true">Population</button>
      <button type="button" class="tab" data-metric="poverty" aria-pressed="false">Poverty (families)</button>
      <button type="button" class="tab" data-metric="hdi" aria-pressed="false">HDI (modelled)</button>
    </div>
  </div>
  <div class="tile-grid" id="tile-map">${tileGrid(true)}</div>
  <div class="tile-legend"><span><span class="swatch" style="background:#dbe4f0"></span>Low</span><span><span class="swatch" style="background:#3a5a8c"></span>Mid</span><span><span class="swatch" style="background:#0a1a33"></span>High</span><span>Tiles are arranged north to south, not to scale.</span></div>
  <p class="src" id="tile-metric-source">Source: PSA, 2024 Census of Population (1 July 2024)</p>
</section>
<section class="card chart-card">
  <div class="card-head"><div><h2>Population by region</h2><p class="card-sub">Millions, 2024 Census — CALABARZON, Metro Manila and Central Luzon hold 39% of the country</p></div></div>
  <div class="chart-body">${hbars}</div>
  ${srcTag('PSA, 2024 Census (Ref. 2026-214, Table 3)')}
</section>
<section class="card">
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
      (s) => `<section class="card source-block">
  <h2>${esc(s.name)}</h2>
  <p>${esc(s.what)}</p>
  <ul>${s.refs.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
</section>`,
    )
    .join('');
  const notes = methodology.map((m) => `<li>${esc(m)}</li>`).join('');
  return `<p class="kicker">Provenance · every figure traced</p>
<h1>Sources &amp; Methodology</h1>
<p class="lede">Every figure on this site can be traced to its official publication. Below is the source for each group of figures, and how we read the data.</p>
<div class="source-list">${blocks}</div>
<section class="card">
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
