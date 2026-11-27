// CIVIQ — the router and the page behaviour.
//
//   #/            Overview
//   #/economy     Economy
//   #/society     Society
//   #/regions     Regions (18-tile map + searchable, sortable table)
//   #/sources     Sources & Methodology
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { home, economy, society, regions, sources, missing } from './views.js';
import { regions as regionData, regionTotals, kpis, populationTrend, gdpGrowth, gdpNominal } from './data.js';
import { metricColor } from './charts.js';

const app = document.getElementById('app');
const navLinks = document.querySelectorAll('[data-nav]');

const routes = {
  '/': home,
  '/economy': economy,
  '/society': society,
  '/regions': regions,
  '/sources': sources,
};

const titles = {
  '/': 'CIVIQ — The Philippines in Numbers',
  '/economy': 'Economy | CIVIQ',
  '/society': 'Society | CIVIQ',
  '/regions': 'Regions | CIVIQ',
  '/sources': 'Sources & Methodology | CIVIQ',
};

function currentPath() {
  const hash = location.hash || '#/';
  const path = hash.replace(/^#/, '') || '/';
  return routes[path] ? path : null;
}

// Chart tabs: each .tab switches the visible pane inside its own chart card.
function bindTabs(root) {
  root.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const card = tab.closest('.chart-card');
      if (!card) return;
      card.querySelectorAll('.tab').forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-pressed', t === tab ? 'true' : 'false');
      });
      card.querySelectorAll('[data-pane]').forEach((pane) => {
        pane.hidden = pane.dataset.pane !== tab.dataset.view;
      });
    });
  });
}

// Region table: live search plus click-to-sort on every column header.
// Sorting is stable and toggles direction on a second click. Regions with
// no HDI value (NIR) sort to the bottom.
function bindRegionTable(root) {
  const input = root.querySelector('#region-search');
  const table = root.querySelector('#region-table');
  const count = root.querySelector('#region-count');
  if (!input || !table) return;
  const tbody = table.querySelector('tbody');
  const original = Array.from(tbody.rows);
  let sortKey = 'rank';
  let sortDir = 1;

  const values = new Map(
    regionData.map((r) => [
      r.code,
      {
        rank: 0, // set below from population rank
        name: r.name,
        population: r.population,
        share: (r.population / regionTotals.residentPopulation) * 100,
        poverty: r.povertyFam2025,
        povertyPop: r.povertyPop2025,
        hdi: r.hdi, // null for NIR — the comparator always sorts nulls last
      },
    ]),
  );
  const byPop = [...regionData].sort((a, b) => b.population - a.population);
  byPop.forEach((r, i) => values.get(r.code).rank = i + 1);

  function apply() {
    const q = input.value.trim().toLowerCase();
    let rows = original.filter((row) => row.cells[1].textContent.toLowerCase().includes(q));
    rows = rows.slice().sort((a, b) => {
      const va = values.get(a.dataset.code)[sortKey];
      const vb = values.get(b.dataset.code)[sortKey];
      // No-data values (HDI for NIR) always sort to the bottom, either way.
      if (va === null && vb !== null) return 1;
      if (vb === null && va !== null) return -1;
      if (typeof va === 'string') return va.localeCompare(vb, 'en') * sortDir;
      return (va - vb) * sortDir;
    });
    tbody.replaceChildren(...rows);
    count.textContent = `${rows.length} regions`;
  }

  input.addEventListener('input', apply);
  table.querySelectorAll('th[data-sort-key]').forEach((th) => {
    th.addEventListener('click', () => {
      const key = th.dataset.sortKey;
      if (sortKey === key) {
        sortDir = -sortDir;
      } else {
        sortKey = key;
        sortDir = 1;
      }
      table.querySelectorAll('th').forEach((h) => {
        h.removeAttribute('aria-sort');
        h.classList.remove('sorted-asc', 'sorted-desc');
      });
      th.setAttribute('aria-sort', sortDir === 1 ? 'ascending' : 'descending');
      th.classList.add(sortDir === 1 ? 'sorted-asc' : 'sorted-desc');
      apply();
    });
  });
}

// Region tile map: metric toggle buttons recolour every tile and swap the
// value shown. Poverty shows the families series (labelled); HDI shows the
// Global Data Lab modelled value (labelled); NIR has no HDI value.
function bindTileMap(root) {
  const map = root.querySelector('#tile-map');
  if (!map) return;
  const tiles = Array.from(map.querySelectorAll('.tile'));
  const metricLabel = root.querySelector('#tile-metric-label');
  const metricSource = root.querySelector('#tile-metric-source');
  const ranges = {
    population: [Math.min(...regionData.map((r) => r.population)), Math.max(...regionData.map((r) => r.population))],
    poverty: [Math.min(...regionData.map((r) => r.povertyFam2025)), Math.max(...regionData.map((r) => r.povertyFam2025))],
    hdi: [Math.min(...regionData.filter((r) => r.hdi !== null).map((r) => r.hdi)), Math.max(...regionData.filter((r) => r.hdi !== null).map((r) => r.hdi))],
  };
  const labels = {
    population: 'Population (2024 Census)',
    poverty: 'Poverty incidence among families, 2025 (%)',
    hdi: 'Human Development Index, 2023 (Global Data Lab, modelled)',
  };
  const sourceLines = {
    population: 'Source: PSA, 2024 Census of Population (1 July 2024)',
    poverty: 'Source: PSA, 2025 FIES — poverty incidence among families, %',
    hdi: 'Source: Global Data Lab subnational HDI v10.x, 2023 (modelled, not UNDP official). NIR: no data — region created 2024.',
  };
  const formatters = {
    population: (v) => `${(v / 1000000).toFixed(2)}m`,
    poverty: (v) => `${v.toFixed(1)}%`,
    hdi: (v) => (v === null ? 'no data' : v.toFixed(3)),
  };
  const valueOf = {
    population: (r) => r.population,
    poverty: (r) => r.povertyFam2025,
    hdi: (r) => r.hdi,
  };

  function applyMetric(metric) {
    const [lo, hi] = ranges[metric];
    tiles.forEach((tile) => {
      const code = tile.dataset.code;
      const r = regionData.find((x) => x.code === code);
      const v = valueOf[metric](r);
      const { bg, fg } = metricColor(metric, v, lo, hi);
      tile.style.background = bg;
      tile.style.color = fg;
      tile.classList.toggle('tile-nodata', v === null);
      tile.querySelector('.tile-value').textContent = formatters[metric](v);
    });
    if (metricLabel) metricLabel.textContent = labels[metric];
    if (metricSource) metricSource.textContent = sourceLines[metric];
  }

  map.closest('.card, section')?.querySelectorAll('[data-metric]')?.forEach((btn) => {
    btn.addEventListener('click', () => {
      const metric = btn.dataset.metric;
      map.closest('.card, section').querySelectorAll('[data-metric]').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      applyMetric(metric);
    });
  });
  applyMetric('population');
}

// Overview top-5 regions card: the Population / Poverty (families)
// toggle re-ranks the five regions from data.js (verified values only)
// and swaps the subtitle. No numbers are invented here.
function bindTopRegions(root) {
  const list = root.querySelector('#top-regions-list');
  if (!list) return;
  const card = list.closest('.top-regions');
  const sub = root.querySelector('#top-regions-sub');
  const subs = {
    population: 'By population, 2024 Census',
    poverty: 'By poverty among families, 2025 (%)',
  };

  function render(metric) {
    const sorted = [...regionData]
      .sort((a, b) => (metric === 'population' ? b.population - a.population : b.povertyFam2025 - a.povertyFam2025))
      .slice(0, 5);
    list.replaceChildren(
      ...sorted.map((r, i) => {
        const li = document.createElement('li');
        li.className = 'rank-item';
        const num = document.createElement('span');
        num.className = 'rank-num';
        num.textContent = String(i + 1);
        const name = document.createElement('span');
        name.className = 'rank-name';
        name.textContent = r.name;
        const value = document.createElement('span');
        value.className = 'rank-value';
        value.textContent = metric === 'population' ? `${(r.population / 1000000).toFixed(2)}m` : `${r.povertyFam2025.toFixed(1)}%`;
        li.append(num, name, value);
        return li;
      }),
    );
    if (sub) sub.textContent = subs[metric];
  }

  card?.querySelectorAll('[data-list-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      card.querySelectorAll('[data-list-metric]').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      render(btn.dataset.listMetric);
    });
  });
}

// CSV download: the headline KPIs, the population and GDP series, and the
// 18 regions as one CSV file, built locally from data.js — no network.
function bindCsvDownload(root) {
  const btn = root.querySelector('#csv-download');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const lines = ['CIVIQ — the Philippines in numbers (sources: PSA, World Bank, UNDP)'];
    lines.push('');
    lines.push('Indicator,Value,Unit,Reference year,Source');
    kpis.forEach((k) => {
      lines.push(`"${k.label}","${k.value}","${k.detail}","${k.source.replace(/,.*$/, '')}","${k.source}"`);
    });
    lines.push('');
    lines.push('Population by census,Year,Millions');
    populationTrend.forEach((d) => lines.push(`Population,${d.year},${d.value}`));
    lines.push('');
    lines.push('GDP nominal,Year,US$ billions');
    gdpNominal.forEach((d) => lines.push(`GDP,${d.year},${d.value}`));
    lines.push('');
    lines.push('GDP growth,Year,Percent');
    gdpGrowth.forEach((d) => lines.push(`GDP growth,${d.year},${d.value}`));
    lines.push('');
    lines.push('Region,Population (2024 Census),Share of resident population (%),Poverty among families 2025 (%),Poverty among population 2025 (%),Poverty among families 2023 (%),HDI 2023 (Global Data Lab, modelled)');
    regionData.forEach((r) => {
      const share = ((r.population / regionTotals.residentPopulation) * 100).toFixed(2);
      lines.push(`"${r.name}",${r.population},${share},${r.povertyFam2025},${r.povertyPop2025},${r.povertyFam2023},${r.hdi === null ? '' : r.hdi}`);
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'civiq-philippines-data.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

function render() {
  window.__shotReady = false;
  const path = currentPath();
  document.title = path ? titles[path] : 'Not found | CIVIQ';
  app.innerHTML = path ? routes[path]() : missing();
  navLinks.forEach((a) => {
    const target = a.getAttribute('href').replace(/^#/, '') || '/';
    a.setAttribute('aria-current', target === path ? 'page' : 'false');
    a.classList.toggle('active', target === path);
  });
  bindTabs(app);
  if (path === '/') {
    bindTopRegions(app);
  }
  if (path === '/regions') {
    bindRegionTable(app);
    bindTileMap(app);
  }
  bindCsvDownload(app);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
