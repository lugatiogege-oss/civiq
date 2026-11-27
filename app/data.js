// CIVIQ — the figures behind the site.
//
// Every number below comes from an official source: the Philippine
// Statistics Authority (PSA), the World Bank's World Development
// Indicators (WDI), the UNDP Human Development Report, or — where
// labelled as such — the Global Data Lab's modelled subnational HDI.
// Each figure on the site is shown with its source and reference year.
// Nothing here is estimated, projected by us, or invented: if a figure
// could not be verified from an official source, it is not in this file.
//
// Units: population in persons; money in US dollars unless noted;
// rates in percent. Shares are computed directly from the cited totals
// in this file, rounded to two decimals.
//
// What we deliberately do NOT show:
// - US$471.5 billion for 2024 GDP — that was the IMF WEO April 2024
//   estimate, superseded by the actual US$461.7 billion.
// - 13.3% underemployment for 2024 — a PSA StatDev misprint; the PSA
//   Labour Force Survey final release says 2024 was 11.9%.
// - GNI per capita labelled as GDP per capita — they are different
//   measures; both are shown, labelled.
// - "~72 years" life expectancy as the total — that is the female-only
//   figure; the total is 69.9 years (2024).

export const META = {
  siteName: 'CIVIQ',
  country: 'Philippines',
  subtitle: 'National Intelligence Platform',
  tagline: 'Understand Nations. Discover What Matters.',
  dataNote: 'Data 2023–2025 · Sources: PSA, World Bank, UNDP',
  lastChecked: 'November 2026',
};

// Headline indicators for the Overview page. `detail` is the short label
// shown under the value; `source` is rendered next to every card.
// `trend` is the verified change line under the value: `arrow` is ▲/▼
// only where a verified year-on-year change exists, `tone` is good
// (navy/green), bad (red) or neutral (grey). `spark` names a verified
// series drawn as a thin sparkline at the card's foot.
export const kpis = [
  {
    id: 'population',
    label: 'Population',
    value: '112,729,484',
    detail: 'people, 1 July 2024 Census',
    note: 'Up 3.69 million from the 2020 Census',
    trend: { text: '+0.80% per year since 2020', arrow: '▲', tone: 'good' },
    spark: 'population',
    source: 'PSA, 2024 Census',
    href: '#/regions',
  },
  {
    id: 'gdp',
    label: 'GDP (nominal)',
    value: '$461.7B',
    detail: 'current US$, 2024',
    note: '2025: $487.1B (World Bank)',
    trend: { text: '+5.6% from 2023', arrow: '▲', tone: 'good' },
    spark: 'gdpNominal',
    source: 'World Bank WDI, 2024',
    href: '#/economy',
  },
  {
    id: 'growth',
    label: 'GDP growth',
    value: '5.7%',
    detail: '2024, real, year on year',
    note: '2025: 4.4% (PSA)',
    trend: { text: '3rd straight year above 5%', arrow: null, tone: 'good' },
    spark: 'growth',
    source: 'PSA, 2024',
    href: '#/economy',
  },
  {
    id: 'gni',
    label: 'GNI per capita',
    value: '$4,470',
    detail: 'Atlas method, 2024',
    note: '2025: $4,850 — upper-middle-income since 1 Jul 2026',
    trend: { text: '+3.5% from 2023', arrow: '▲', tone: 'good' },
    spark: 'gniPerCapita',
    source: 'World Bank via PSA StatDev, 2024',
    href: '#/economy',
  },
  {
    id: 'poverty',
    label: 'Poverty',
    value: '9.7%',
    detail: '11.08 million people · 2025 FIES',
    note: 'Down from 15.5% in 2023 — lowest on record',
    trend: { text: '▼ 5.8 points from 2023', arrow: '▼', tone: 'good' },
    spark: 'poverty',
    source: 'PSA, 2025 FIES',
    href: '#/society',
  },
  {
    id: 'unemployment',
    label: 'Unemployment',
    value: '4.2%',
    detail: '2.15 million unemployed · 2025',
    note: '2024: 3.8% — rate rose 0.4 points',
    trend: { text: '▲ 0.4 points from 2024', arrow: '▲', tone: 'bad' },
    spark: 'unemployment',
    source: 'PSA LFS final, 2025',
    href: '#/society',
  },
  {
    id: 'inflation',
    label: 'Inflation',
    value: '1.7%',
    detail: 'annual average, 2025',
    note: 'Latest monthly: 7.8% (Oct 2026, PSA)',
    trend: { text: '▼ from 3.2% in 2024', arrow: '▼', tone: 'good' },
    spark: 'inflation',
    source: 'PSA, 2025',
    href: '#/economy',
  },
  {
    id: 'hdi',
    label: 'Human Development Index',
    value: '0.720',
    detail: '2023 · rank 117 of 193',
    note: 'High human development',
    trend: { text: '▲ from 0.714 in 2022 (revised)', arrow: '▲', tone: 'good' },
    spark: 'hdi',
    source: 'UNDP HDR 2025',
    href: '#/society',
  },
];

// Population by census (millions). Census counts on the census reference
// date — NOT the World Bank/UN mid-year estimates (2024: 115.84m), which
// use a different denominator. Source: PSA, 2024 POPCEN release,
// Ref. 2025-258, Table 1.
export const populationTrend = [
  { year: 2010, value: 92.34 },
  { year: 2015, value: 100.98 },
  { year: 2020, value: 109.04 },
  { year: 2024, value: 112.73 },
];

// GDP, nominal, current US$ billions. Source: World Bank WDI,
// NY.GDP.MKTP.CD (exact: 2024 $461,671,157,905; 2025 $487,086,123,720).
export const gdpNominal = [
  { year: 2018, value: 346.8 },
  { year: 2019, value: 376.8 },
  { year: 2020, value: 361.8 },
  { year: 2021, value: 394.1 },
  { year: 2022, value: 404.4 },
  { year: 2023, value: 437.1 },
  { year: 2024, value: 461.7 },
  { year: 2025, value: 487.1 },
];

// Real GDP growth, percent year on year. Source: PSA (2024 revised to
// 5.7% from the original 5.6% print, annual revision 8 Apr 2026);
// World Bank WDI NY.GDP.MKTP.KD.ZG agrees to the decimal.
export const gdpGrowth = [
  { year: 2019, value: 6.1 },
  { year: 2020, value: -9.5 },
  { year: 2021, value: 5.7 },
  { year: 2022, value: 7.6 },
  { year: 2023, value: 5.5 },
  { year: 2024, value: 5.7 },
  { year: 2025, value: 4.4 },
];

// GNI per capita, Atlas method, US$. Source: World Bank WDI
// NY.GNP.PCAP.CD (via PSA StatDev headline table).
export const gniPerCapita = [
  { year: 2018, value: 3610 },
  { year: 2019, value: 3760 },
  { year: 2020, value: 3350 },
  { year: 2021, value: 3570 },
  { year: 2022, value: 4010 },
  { year: 2023, value: 4320 },
  { year: 2024, value: 4470 },
  { year: 2025, value: 4850 },
];

// GDP per capita, US$. The two sources differ because of the population
// denominator (World Bank uses its mid-year estimate; IMF ~113.2m).
// Shown separately on the Economy page, each labelled.
export const gdpPerCapita = {
  worldBank: [
    { year: 2023, value: 3804 },
    { year: 2024, value: 3985 },
    { year: 2025, value: 4171 },
  ],
  imf: [{ year: 2024, value: 4079 }],
};

// Poverty incidence among the population, percent. Source: PSA, Family
// Income and Expenditure Survey (FIES). 2025 is preliminary.
export const povertyTrend = [
  { year: 2015, value: 23.5 },
  { year: 2018, value: 16.7 },
  { year: 2021, value: 18.1 },
  { year: 2023, value: 15.5 },
  { year: 2025, value: 9.7 },
];

// Unemployment rate, percent of labour force, annual averages.
// Source: PSA, Labour Force Survey (final estimates). 2020–2023 as
// revised in later PSA releases (2020: 10.4%; 2023: 4.4%).
export const unemploymentTrend = [
  { year: 2019, value: 5.1 },
  { year: 2020, value: 10.4 },
  { year: 2021, value: 7.8 },
  { year: 2022, value: 5.4 },
  { year: 2023, value: 4.4 },
  { year: 2024, value: 3.8 },
  { year: 2025, value: 4.2 },
];

// Underemployment rate, percent of employed, annual averages.
// Source: PSA, Labour Force Survey. 2024 is 11.9% — the PSA StatDev
// 2025 release's "13.3% in 2024" is a misprint and is not used.
export const underemploymentTrend = [
  { year: 2019, value: 13.8 },
  { year: 2020, value: 16.2 },
  { year: 2021, value: 15.9 },
  { year: 2022, value: 14.2 },
  { year: 2023, value: 12.3 },
  { year: 2024, value: 11.9 },
  { year: 2025, value: 11.9 },
];

// Inflation, consumer prices, annual average percent. Source: World Bank
// WDI FP.CPI.TOTL.ZG; PSA StatDev confirms 2024: 3.2% and 2025: 1.7%.
export const inflationTrend = [
  { year: 2019, value: 2.4 },
  { year: 2020, value: 2.4 },
  { year: 2021, value: 3.9 },
  { year: 2022, value: 5.8 },
  { year: 2023, value: 6.0 },
  { year: 2024, value: 3.2 },
  { year: 2025, value: 1.7 },
];

// Life expectancy at birth, years. Source: World Bank WDI (UN World
// Population Prospects 2024): total, female, male. The 2021 dip is the
// COVID-19 mortality shock.
export const lifeExpTrend = [
  { year: 2018, value: 69.8 },
  { year: 2019, value: 69.7 },
  { year: 2020, value: 70.1 },
  { year: 2021, value: 66.7 },
  { year: 2022, value: 69.5 },
  { year: 2023, value: 69.8 },
  { year: 2024, value: 69.9 },
];

// Human Development Index. Source: UNDP, Human Development Report 2025.
// 2022 was revised from 0.710 (as originally published) to 0.714.
export const hdiTrend = [
  { year: 2022, value: 0.714 },
  { year: 2023, value: 0.72 },
];

// ---- Regions (18) ----
// Population: PSA, 2024 Census of Population, 1 July 2024 (resident
// population; the 18 values sum to 112,727,776 — the headline total
// 112,729,484 also counts 1,708 Filipinos abroad). Poverty: PSA, 2025
// FIES, poverty incidence among FAMILIES (not population) — the map's
// poverty toggle uses this series and is labelled as such. HDI: Global
// Data Lab subnational HDI v10.x, 2023 (MODELLED, not UNDP official);
// NIR has no value — the region was created in 2024 and GDL's geography
// predates it. (r) = 2023 figure revised after Sulu province moved from
// BARMM to Region IX in 2025.
export const regions = [
  { code: 'NCR', name: 'Metro Manila (NCR)', population: 14001751, povertyFam2025: 0.6, povertyPop2025: 1.2, povertyFam2023: 1.1, hdi: 0.753 },
  { code: 'CAR', name: 'Cordillera Administrative Region', population: 1808985, povertyFam2025: 2.7, povertyPop2025: 4.5, povertyFam2023: 4.4, hdi: 0.748 },
  { code: 'I', name: 'Ilocos Region', population: 5342453, povertyFam2025: 4.0, povertyPop2025: 6.1, povertyFam2023: 8.4, hdi: 0.72 },
  { code: 'II', name: 'Cagayan Valley', population: 3777608, povertyFam2025: 4.4, povertyPop2025: 6.7, povertyFam2023: 7.2, hdi: 0.727 },
  { code: 'III', name: 'Central Luzon', population: 12989074, povertyFam2025: 1.9, povertyPop2025: 3.0, povertyFam2023: 5.7, hdi: 0.734 },
  { code: 'IV-A', name: 'CALABARZON', population: 16933234, povertyFam2025: 2.7, povertyPop2025: 4.2, povertyFam2023: 5.3, hdi: 0.734 },
  { code: 'IV-B', name: 'MIMAROPA', population: 3245446, povertyFam2025: 11.3, povertyPop2025: 16.6, povertyFam2023: 16.3, hdi: 0.704 },
  { code: 'V', name: 'Bicol Region', population: 6064426, povertyFam2025: 16.8, povertyPop2025: 23.3, povertyFam2023: 20.3, hdi: 0.69 },
  { code: 'VI', name: 'Western Visayas', population: 4861911, povertyFam2025: 5.2, povertyPop2025: 7.7, povertyFam2023: 9.8, hdi: 0.723 },
  { code: 'NIR', name: 'Negros Island Region', population: 4904944, povertyFam2025: 14.3, povertyPop2025: 20.4, povertyFam2023: 22.6, hdi: null },
  { code: 'VII', name: 'Central Visayas', population: 6640875, povertyFam2025: 8.7, povertyPop2025: 12.1, povertyFam2023: 12.3, hdi: 0.704 },
  { code: 'VIII', name: 'Eastern Visayas', population: 4625929, povertyFam2025: 12.8, povertyPop2025: 18.2, povertyFam2023: 20.3, hdi: 0.706 },
  { code: 'IX', name: 'Zamboanga Peninsula', population: 5089934, povertyFam2025: 9.8, povertyPop2025: 14.4, povertyFam2023: 22.5, hdi: 0.684, revised2023: true },
  { code: 'X', name: 'Northern Mindanao', population: 5178326, povertyFam2025: 14.4, povertyPop2025: 20.3, povertyFam2023: 18.4, hdi: 0.721 },
  { code: 'XI', name: 'Davao Region', population: 5389422, povertyFam2025: 5.5, povertyPop2025: 8.1, povertyFam2023: 11.3, hdi: 0.717 },
  { code: 'XII', name: 'SOCCSKSARGEN', population: 4462776, povertyFam2025: 9.6, povertyPop2025: 14.1, povertyFam2023: 17.0, hdi: 0.694 },
  { code: 'XIII', name: 'Caraga', population: 2865196, povertyFam2025: 7.8, povertyPop2025: 11.3, povertyFam2023: 14.9, hdi: 0.719 },
  { code: 'BARMM', name: 'Bangsamoro Autonomous Region in Muslim Mindanao', population: 4545486, povertyFam2025: 12.8, povertyPop2025: 18.4, povertyFam2023: 26.0, hdi: 0.639, revised2023: true },
];

export const regionTotals = {
  residentPopulation: 112727776,
  population: 112729484,
  povertyFam2025: 6.4,
  povertyPop2025: 9.7,
  povertyFam2023: 10.9,
};

// Regional inflation, October 2026, year on year. Source: PSA, Summary
// Inflation Report, October 2026 (Ref. 2026-351, 5 Nov 2026) and PSA
// regional releases. Verified for 12 of 18 regions only — the other six
// (Zamboanga Peninsula, Northern Mindanao, Davao, SOCCSKSARGEN, Caraga,
// BARMM) are NOT shown, not estimated.
export const regionalInflation = [
  { code: 'NCR', value: 5.9 },
  { code: 'CAR', value: 9.2 },
  { code: 'I', value: 7.7 },
  { code: 'II', value: 7.7 },
  { code: 'III', value: 8.2 },
  { code: 'IV-A', value: 7.6 },
  { code: 'IV-B', value: 6.7 },
  { code: 'V', value: 9.1 },
  { code: 'VI', value: 9.7 },
  { code: 'NIR', value: 7.2 },
  { code: 'VII', value: 9.5 },
  { code: 'VIII', value: 8.4 },
];

// ---- Age structure (2024 Census) ----
// Household population (not total population): 112.33 million. The 17
// five-year bands below are PSA Table 2, "Household Population by Sex and
// Five-Year Age Group, 2020 and 2024" (Ref. 2026-229), read from PSA's own
// OpenSTAT / PX-Web API, table 0201A6DPAG0.px (2024 Census) — the PDF
// renders the same table as images, so the API is the same underlying
// table. Every published figure in the release reconciles exactly: bands
// sum to 112,325,293 (male 56,676,100; female 55,649,193); 0–14 = 29.98m;
// 15–64 = 74.95m; 65+ = 7.40m. The 80+ band is the exact sum of the API's
// 80–84 and 85+ rows. Values in millions, oldest band first (the pyramid
// renders top-down, youngest at the bottom).
export const ageBands5 = [
  { label: '80+', male: 0.351, female: 0.779 },
  { label: '75–79', male: 0.464, female: 0.732 },
  { label: '70–74', male: 0.896, female: 1.167 },
  { label: '65–69', male: 1.399, female: 1.610 },
  { label: '60–64', male: 1.946, female: 2.078 },
  { label: '55–59', male: 2.298, female: 2.360 },
  { label: '50–54', male: 2.779, female: 2.711 },
  { label: '45–49', male: 3.191, female: 3.054 },
  { label: '40–44', male: 3.656, female: 3.459 },
  { label: '35–39', male: 4.003, female: 3.796 },
  { label: '30–34', male: 4.618, female: 4.423 },
  { label: '25–29', male: 4.866, female: 4.710 },
  { label: '20–24', male: 5.239, female: 5.065 },
  { label: '15–19', male: 5.486, female: 5.208 },
  { label: '10–14', male: 5.635, female: 5.276 },
  { label: '5–9', male: 5.272, female: 4.919 },
  { label: '0–4', male: 4.579, female: 4.303 },
];

export const ageFacts = [
  { label: 'Household population', value: '112.33 million', source: 'PSA, 2024 Census', note: '99.6% of the 112,729,484 total; the rest is institutional population' },
  { label: 'Median age', value: '27.7 years', source: 'PSA, 2024 Census', note: '2020: 25.3 years; 2015: 24.3 years' },
  { label: 'Sex ratio', value: '102 males per 100 females', source: 'PSA, 2024 Census', note: 'Male 56.68m (50.5%), female 55.65m (49.5%)' },
  { label: 'Dependency ratio', value: '50 per 100 working-age', source: 'PSA, 2024 Census', note: '2020: 57' },
  { label: 'School-age (5–24)', value: '42.10 million', source: 'PSA, 2024 Census', note: '37.5% of household population' },
  { label: 'Youth (15–30)', value: '32.40 million', source: 'PSA, 2024 Census', note: '28.8% of household population' },
  { label: 'Voting-age (18+)', value: '75.89 million', source: 'PSA, 2024 Census', note: '67.6% of household population' },
  { label: 'Senior citizens (60+)', value: '11.42 million', source: 'PSA, 2024 Census', note: '10.2% of household population; 55.7% female' },
];

// ---- Economy detail ----
export const economy = {
  gdp: {
    nominal2024: 461.7,
    nominal2025: 487.1,
    perCapitaWB2024: 3985,
    perCapitaWB2025: 4171,
    perCapitaIMF2024: 4079,
    source: 'World Bank WDI; IMF',
  },
  inflation: {
    avg2025: 1.7,
    avg2024: 3.2,
    latestMonthly: { value: 7.8, month: 'October 2026', prevMonth: 7.2, yearAgo: 1.7 },
    ytdAvg2026: 5.6,
    core: 5.4,
    food: 6.4,
    transport: 20.1,
    source: 'PSA, Summary Inflation Report, October 2026 (Ref. 2026-351, 5 Nov 2026)',
  },
  trade: {
    exports: { value: 84.48, change: 15.3 },
    imports: { value: 134.2, change: 5.2 },
    total: { value: 218.68, change: 8.9 },
    deficit: { value: -49.72, note: 'Deficit narrowed 8.5% from 2024' },
    source: 'PSA, 2025 external trade in goods (preliminary)',
  },
};

// ---- Society detail ----
export const society = {
  poverty: {
    rate2025: 9.7,
    people2025: '11.08 million',
    rate2023: 15.5,
    people2023: '17.54 million',
    families2025: 6.4,
    families2023: 10.9,
    threshold2025: '₱35,121 per person per year',
    source: 'PSA, 2025 FIES (preliminary)',
  },
  labour: {
    unemployment2025: { rate: 4.2, people: '2.15 million' },
    unemployment2024: { rate: 3.8, people: '1.94 million' },
    labourForce2025: '51.17 million',
    underemployment2025: { rate: 11.9, people: '5.83 million' },
    source: 'PSA, 2025 Annual Provincial Labor Market Statistics (Final), 11 Nov 2026',
  },
  hdi: {
    value: 0.72,
    rank: '117 of 193',
    category: 'High human development',
    prev: 0.714,
    prevYear: 2022,
    source: 'UNDP, Human Development Report 2025 (released 6 May 2025)',
  },
  lifeExpectancy: {
    total2024: 69.9,
    female2024: 73.0,
    male2024: 67.0,
    total2023: 69.8,
    female2023: 72.8,
    male2023: 66.9,
    source: 'World Bank WDI (UN World Population Prospects 2024)',
  },
};

// Key findings for the Overview page: short, sourced takeaways.
export const highlights = [
  {
    title: 'Poverty fell to 9.7% — the lowest on record',
    text: '11.08 million Filipinos lived below the poverty line in 2025, down from 15.5% (17.54 million) in 2023. Every one of the 18 regions improved on the families measure; Bicol remains highest at 16.8% of families, Metro Manila lowest at 0.6%.',
    source: 'PSA, 2025 FIES',
  },
  {
    title: 'Growth slowed to 4.4% in 2025',
    text: 'After 5.7% in 2024, real GDP growth eased to 4.4% in 2025. The economy is now $487.1 billion — the largest in Philippine history — with GNI per capita at $4,850, above the upper-middle-income line.',
    source: 'PSA; World Bank WDI',
  },
  {
    title: 'Inflation surged to 7.8% in October 2026',
    text: 'From a 1.7% annual average in 2025, headline inflation jumped to 7.8% year on year in October 2026, driven by transport (+20.1%). The year-to-date average for 2026 is 5.6%.',
    source: 'PSA, Summary Inflation Report, Oct 2026',
  },
  {
    title: '112.7 million people — and getting older',
    text: 'Median age reached 27.7 years in the 2024 Census, up from 25.3 in 2020. Children (0–14) are now 26.7% of the household population, seniors (65+) 6.6%, and 102 males are born for every 100 females.',
    source: 'PSA, 2024 Census',
  },
];

// Sources page: where every figure comes from, and how to read it.
export const sources = [
  {
    name: 'Philippine Statistics Authority (PSA)',
    what: 'Population and census, national accounts and GDP growth, labour force, poverty (FIES), consumer prices and inflation, external trade.',
    refs: [
      '2024 Census of Population (POPCEN), Ref. 2025-258, 17 Jul 2025 — population 112,729,484 (Proclamation No. 973)',
      'Age and Sex Distribution in the Philippine Population (2024 Census), Ref. 2026-229, 17 Jul 2026 — Table 2 (five-year age bands), read from PSA OpenSTAT table 0201A6DPAG0.px',
      'PSA Releases Annual Revisions to National Accounts, 8 Apr 2026 — GDP growth 5.7% (2024), 4.4% (2025)',
      '2025 Annual Provincial Labor Market Statistics (Final), 11 Nov 2026 — unemployment 4.2%, underemployment 11.9%',
      'Poverty Incidence in All Regions Declined Between 2023 and 2025, Ref. 2026-273, 26 Aug 2026 — poverty 9.7% (2025)',
      '2025 Full Year Official Poverty Statistics, Table 2 (Ref. 2026-273) — poverty incidence among the population by region, 2025',
      'Summary Inflation Report, Consumer Price Index, October 2026, Ref. 2026-351, 5 Nov 2026 — headline 7.8%',
      'External Trade in Goods, 2025 (preliminary) — exports $84.48B, imports $134.20B',
      'Highlights on Population Density, Ref. 2026-214, 6 Jul 2026 — population by region (Table 3)',
    ],
  },
  {
    name: 'World Bank — World Development Indicators',
    what: 'GDP in current US dollars, GNI and GDP per capita, life expectancy, CPI inflation series.',
    refs: [
      'NY.GDP.MKTP.CD — GDP $461.7B (2024), $487.1B (2025)',
      'NY.GNP.PCAP.CD — GNI per capita $4,470 (2024), $4,850 (2025)',
      'NY.GDP.PCAP.CD — GDP per capita $3,985 (2024), $4,171 (2025)',
      'SP.DYN.LE00.IN — life expectancy 69.9 years (2024); female 73.0, male 67.0',
      'FP.CPI.TOTL.ZG — CPI inflation, annual average 1.7% (2025), 3.2% (2024)',
    ],
  },
  {
    name: 'United Nations Development Programme (UNDP)',
    what: 'Human Development Index and country ranking.',
    refs: [
      'Human Development Report 2025 (released 6 May 2025) — HDI 0.720 (2023), rank 117 of 193; 2022 revised to 0.714',
    ],
  },
  {
    name: 'Global Data Lab (modelled — not official)',
    what: 'Subnational HDI by region, used only for the Regions page toggle and labelled as modelled on every use.',
    refs: [
      'Subnational HDI v10.x, 2023 (published 2025) — national total 0.720, matching UNDP; Negros Island Region has no value',
    ],
  },
  {
    name: 'International Monetary Fund (IMF)',
    what: 'GDP per capita as a second reading; the WEO April 2024 GDP estimate is NOT used (see methodology).',
    refs: [
      'GDP per capita $4,079 (2024) via Destatis country profile tabulation',
    ],
  },
];

export const methodology = [
  'Every figure on this site is a published official figure, shown with its source and reference year. Nothing is estimated by us, except shares (percent of a cited total) computed directly from the numbers in this file and rounded to two decimals.',
  'Population uses census counts: 112,729,484 on 1 July 2024. The World Bank / UN mid-year estimate for 2024 (115,843,670) is a different denominator — GDP per capita divides GDP by the World Bank estimate, so do not divide our GDP by the census count and expect the same answer.',
  'Poverty is measured by the Family Income and Expenditure Survey (FIES). The headline is poverty incidence among the population (9.7% in 2025). The regional map uses poverty incidence among families (6.4% nationally in 2025) because the population-by-region table is published separately; the map labels the series explicitly.',
  'GNI per capita (Atlas method) is not GDP per capita. Both are shown on the Economy page, each labelled with its source.',
  'Underemployment: the PSA Labour Force Survey final release says 2024 was 11.9%. The PSA StatDev 2025 release prints 13.3% for 2024; that is a misprint in StatDev and is not used here.',
  'Regional HDI is Global Data Lab modelled data (2023), not UNDP official data. It is labelled "modelled" wherever it appears. Negros Island Region has no value because the region was created in 2024 and the model geography predates it.',
  'Sulu province moved from BARMM to Region IX (Zamboanga Peninsula) in 2025. The 2023 poverty figures for Region IX and BARMM are revised (r) for comparability and are marked as such.',
  'HDI 2022 was revised by UNDP from 0.710 (as originally published in HDR 2023/24) to 0.714 in HDR 2025. We use the revised series.',
  'Inflation: annual averages are the headline. The October 2026 print (7.8%) is a single-month year-on-year rate, not an annual average.',
  'We do not use the IMF World Economic Outlook April 2024 estimate of $471.5 billion for 2024 GDP. That was a pre-actual projection; the actual, confirmed by the World Bank, IMF and PSA, is $461.7 billion.',
  'The population pyramid shows the 17 five-year bands from PSA Table 2 (Ref. 2026-229), read from PSA OpenSTAT table 0201A6DPAG0.px; the 80+ band is the exact sum of the 80–84 and 85+ rows. The pyramid uses the household population (112.33 million), not the total population — the institutional population is excluded from the age table.',
  'CIVIQ is not an official PSA site and is not affiliated with the Philippine government, PSA, the World Bank, or UNDP. "CIVIQ" is our own name for this entry.',
];
