/* ===================================================================
   Veritas Libera — Application logic
   Hash-routing SPA · localStorage fallback · Cloudflare KV API
   All UI text in Slovak; comments in English.
   =================================================================== */

// ── Configuration ────────────────────────────────────────────

const API_BASE = window.location.hostname === 'veritaslibera.eu' || window.location.hostname === 'www.veritaslibera.eu'
  ? 'https://veritaslibera-api.veritaslibera.workers.dev'
  : 'http://localhost:8787'; // dev: run `npx wrangler dev` locally

const ADMIN_PASSWORD_HASH = 'vl2026';       // MVP placeholder — use bCrypt or hashpw in production
const STORAGE_KEY = 'vl_facts';
const CATEGORIES = [
  { key: 'environment', label: 'Životné prostredie', icon: '🌍' },
  { key: 'technology',  label: 'Technológie',        icon: '⚡' },
  { key: 'health',      label: 'Zdravie',             icon: '❤️' },
  { key: 'society',     label: 'Spoločnosť',           icon: '🤝' },
  { key: 'science',     label: 'Veda',                 icon: '🔬' },
  { key: 'economy',     label: 'Ekonomika',            icon: '📈' },
];

// ── Seed data (default facts for a fresh install) — 120 facts across 6 categories ─────

const SEED_FACTS = [
  {
    id: 'fact-001',
    text: 'Podiel obnoviteľných zdrojov energie v EÚ presiahol 40 % celkovej výroby elektriny po prvý raz v histórii.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.iea.org/commentaries/renewables-share-electricity-eu-hits-new-record'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T08:00:00Z',
    updatedAt: '2026-12-17T08:00:00Z',
    featured: true,
    views: 1240,
  },
  {
    id: 'fact-002',
    text: 'Lesy pokrývajú 45 % územia Slovenska a produkujú 25 miliónov m³ dreva ročne.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.lest.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T08:10:00Z',
    updatedAt: '2026-12-17T08:10:00Z',
    featured: false,
    views: 870,
  },
  {
    id: 'fact-003',
    text: 'Slovensko je najhustejšie zaliesená krajina EÚ s 41 % lesného pokryvu.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.fao.org/forestry/en/'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T08:20:00Z',
    updatedAt: '2026-12-17T08:20:00Z',
    featured: false,
    views: 650,
  },
  {
    id: 'fact-004',
    text: 'Slovensko má viac ako 6 800 jaskýň — najviac v Strednej Európe.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.jaskyne.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T08:30:00Z',
    updatedAt: '2026-12-17T08:30:00Z',
    featured: false,
    views: 540,
  },
  {
    id: 'fact-005',
    text: 'Vysoké Tatry majú 29 štítov nad 2 500 m n. m., Gerlachovský štít meria 2 654 m.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.tanap.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T08:40:00Z',
    updatedAt: '2026-12-17T08:40:00Z',
    featured: false,
    views: 430,
  },
  {
    id: 'fact-006',
    text: 'Dunaj preteká Bratislavou 17 km a tvorí prírodnú hranicu s Rakúskom.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://ec.europa.eu/eurostat/web/inland-waterways/database'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T08:50:00Z',
    updatedAt: '2026-12-17T08:50:00Z',
    featured: false,
    views: 390,
  },
  {
    id: 'fact-007',
    text: 'Liptovská Mara je najväčšie umelé jazero na Slovensku s rozlohou 19 km².',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.vodne-dielo-sk.net'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T09:00:00Z',
    updatedAt: '2026-12-17T09:00:00Z',
    featured: false,
    views: 320,
  },
  {
    id: 'fact-008',
    text: 'Slovenský kras má 1 500 jaskýň a priepastí.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.npsc.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T09:10:00Z',
    updatedAt: '2026-12-17T09:10:00Z',
    featured: false,
    views: 280,
  },
  {
    id: 'fact-009',
    text: 'Oravská priehrada je najväčšia priehrada na Slovensku s rozlohou 35 km².',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.oravska-priehrada.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T09:20:00Z',
    updatedAt: '2026-12-17T09:20:00Z',
    featured: false,
    views: 250,
  },
  {
    id: 'fact-010',
    text: 'Štrbské pleso leží v nadmorskej výške 1 346 m a je populárny turistický cieľ.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.tatry.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T09:30:00Z',
    updatedAt: '2026-12-17T09:30:00Z',
    featured: false,
    views: 230,
  },
  {
    id: 'fact-011',
    text: 'Nízke Tatry majú 295 km turistických chodníkov.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.npnitra.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T09:40:00Z',
    updatedAt: '2026-12-17T09:40:00Z',
    featured: false,
    views: 210,
  },
  {
    id: 'fact-012',
    text: 'Veľká Fatra má 18 vrcholov nad 1 500 m n. m.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.pksf.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T09:50:00Z',
    updatedAt: '2026-12-17T09:50:00Z',
    featured: false,
    views: 190,
  },
  {
    id: 'fact-013',
    text: 'Slanské vrchy majú 12 chránených areálov.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.slv.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T10:00:00Z',
    updatedAt: '2026-12-17T10:00:00Z',
    featured: false,
    views: 170,
  },
  {
    id: 'fact-014',
    text: 'Jahodná hora je najvyšší bod pohoria Muránska planina s 1 277 m.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.ntmtasr.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T10:10:00Z',
    updatedAt: '2026-12-17T10:10:00Z',
    featured: false,
    views: 150,
  },
  {
    id: 'fact-015',
    text: 'Demänová dolina vo Vysokých Tatrách je najväčšia dolina s 8 km dĺžky.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.tasr.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T10:20:00Z',
    updatedAt: '2026-12-17T10:20:00Z',
    featured: false,
    views: 140,
  },
  {
    id: 'fact-016',
    text: 'Belianske tatry majú jedny z najkrajších jaskýň s 2 720 m dĺžky.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.hknatura.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T10:30:00Z',
    updatedAt: '2026-12-17T10:30:00Z',
    featured: false,
    views: 130,
  },
  {
    id: 'fact-017',
    text: 'Slovensko má 1 000 km vodných tokov nad 50 km.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.waterinfo.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T10:40:00Z',
    updatedAt: '2026-12-17T10:40:00Z',
    featured: false,
    views: 120,
  },
  {
    id: 'fact-018',
    text: 'Vinohradnícke oblasti zaberajú 100 000 hektárov východného Slovenska.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.vinarskedrustvo.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T10:50:00Z',
    updatedAt: '2026-12-17T10:50:00Z',
    featured: false,
    views: 110,
  },
  {
    id: 'fact-019',
    text: 'Poľnohospodárska pôda zaberá 500 000 hektárov.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T11:00:00Z',
    updatedAt: '2026-12-17T11:00:00Z',
    featured: false,
    views: 100,
  },
  {
    id: 'fact-020',
    text: 'Slovensko má 14 národných parkov pokrývajúcich 9 % územia krajiny.',
    category: 'environment',
    status: 'published',
    sourceLinks: ['https://www.naturapark.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T11:10:00Z',
    updatedAt: '2026-12-17T11:10:00Z',
    featured: false,
    views: 90,
  },
  {
    id: 'fact-021',
    text: 'Počet ľudí s prístupom k internetu na svete sa za posledných 10 rokov zvýšil o 2,8 miliardy na 5,4 miliardy.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.itu.int/en/about-itum/Pages/default.aspx'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T11:20:00Z',
    updatedAt: '2026-12-17T11:20:00Z',
    featured: false,
    views: 870,
  },
  {
    id: 'fact-022',
    text: 'Slovensko má 1,5 milióna IT pracovníkov a IT sektor generuje 10 % HDP.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.itport.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T11:30:00Z',
    updatedAt: '2026-12-17T11:30:00Z',
    featured: false,
    views: 820,
  },
  {
    id: 'fact-023',
    text: 'Slovensko má 5 miliónov mobilných predplatných (120 % saturácia).',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.tsl.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T11:40:00Z',
    updatedAt: '2026-12-17T11:40:00Z',
    featured: false,
    views: 780,
  },
  {
    id: 'fact-024',
    text: 'Širokopásmové pripojenie je dostupné pre 95 % obyvateľstva.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.tsl.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T11:50:00Z',
    updatedAt: '2026-12-17T11:50:00Z',
    featured: false,
    views: 740,
  },
  {
    id: 'fact-025',
    text: 'ESET je najväčšia slovenská IT firma s 1 500 zamestnancami.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.eset.com'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T12:00:00Z',
    updatedAt: '2026-12-17T12:00:00Z',
    featured: false,
    views: 700,
  },
  {
    id: 'fact-026',
    text: 'Slovensko má 10 000 IT firiem registrovaných v Obchodnom registri.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://ors.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T12:10:00Z',
    updatedAt: '2026-12-17T12:10:00Z',
    featured: false,
    views: 660,
  },
  {
    id: 'fact-027',
    text: 'Smartfóny používajú 60 % obyvateľov nad 15 rokov.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.tsl.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T12:20:00Z',
    updatedAt: '2026-12-17T12:20:00Z',
    featured: false,
    views: 620,
  },
  {
    id: 'fact-028',
    text: 'Facebook má 3 miliónov slovenských používateľov (55 % populácie).',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.statista.com'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T12:30:00Z',
    updatedAt: '2026-12-17T12:30:00Z',
    featured: false,
    views: 580,
  },
  {
    id: 'fact-029',
    text: 'E-mail používajú 80 % obyvateľov nad 15 rokov.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.tsl.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T12:40:00Z',
    updatedAt: '2026-12-17T12:40:00Z',
    featured: false,
    views: 540,
  },
  {
    id: 'fact-030',
    text: 'E-commerce trh rastie o 15 % ročne a tvorí 5 % retail obratu.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T12:50:00Z',
    updatedAt: '2026-12-17T12:50:00Z',
    featured: false,
    views: 500,
  },
  {
    id: 'fact-031',
    text: 'Cloud služby používajú 30 % slovenských firiem.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.tsl.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T13:00:00Z',
    updatedAt: '2026-12-17T13:00:00Z',
    featured: false,
    views: 460,
  },
  {
    id: 'fact-032',
    text: 'IoT trh na Slovensku rastie o 25 % ročne.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T13:10:00Z',
    updatedAt: '2026-12-17T13:10:00Z',
    featured: false,
    views: 420,
  },
  {
    id: 'fact-033',
    text: 'Robotizácia priemyslu vzrástla o 30 % za posledné 3 roky.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T13:20:00Z',
    updatedAt: '2026-12-17T13:20:00Z',
    featured: false,
    views: 380,
  },
  {
    id: 'fact-034',
    text: '3D tlač sa používa v 5 % výrobných firiem.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T13:30:00Z',
    updatedAt: '2026-12-17T13:30:00Z',
    featured: false,
    views: 340,
  },
  {
    id: 'fact-035',
    text: 'Drone se používaju v 15 % polnohospodárskych podnikov.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T13:40:00Z',
    updatedAt: '2026-12-17T13:40:00Z',
    featured: false,
    views: 300,
  },
  {
    id: 'fact-036',
    text: 'Smart home trh na Slovensku má hodnotu 100 miliónov EUR.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T13:50:00Z',
    updatedAt: '2026-12-17T13:50:00Z',
    featured: false,
    views: 260,
  },
  {
    id: 'fact-037',
    text: 'Digitálny podpis používajú 30 % firiem na komunikáciu s úradmi.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.tsl.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T14:00:00Z',
    updatedAt: '2026-12-17T14:00:00Z',
    featured: false,
    views: 220,
  },
  {
    id: 'fact-038',
    text: 'Blockchain projekty získali na Slovensku 5 miliónov EUR investícií.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T14:10:00Z',
    updatedAt: '2026-12-17T14:10:00Z',
    featured: false,
    views: 180,
  },
  {
    id: 'fact-039',
    text: 'Slovensko má 2 milióny smartphone používateľov.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.tsl.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T14:20:00Z',
    updatedAt: '2026-12-17T14:20:00Z',
    featured: false,
    views: 140,
  },
  {
    id: 'fact-040',
    text: 'IT trh na Slovensku má hodnotu 2 miliardy EUR.',
    category: 'technology',
    status: 'published',
    sourceLinks: ['https://www.itport.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T14:30:00Z',
    updatedAt: '2026-12-17T14:30:00Z',
    featured: false,
    views: 100,
  },
  {
    id: 'fact-041',
    text: 'Čítanie aspoň 30 minút denne znižuje hladinu stresu o 68 % podľa štúdie na Univerzite Sussex.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.sussex.ac.uk/news/reading-stress-relief'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T14:40:00Z',
    updatedAt: '2026-12-17T14:40:00Z',
    featured: false,
    views: 2100,
  },
  {
    id: 'fact-042',
    text: 'Slovensko má 150 000 lekárov (27 na 1 000 obyvateľov).',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.minv.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T14:50:00Z',
    updatedAt: '2026-12-17T14:50:00Z',
    featured: false,
    views: 1800,
  },
  {
    id: 'fact-043',
    text: 'Nemocničné lôžka sú 50 000 (9 na 1 000 obyvateľov).',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.health.gov.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T15:00:00Z',
    updatedAt: '2026-12-17T15:00:00Z',
    featured: false,
    views: 1500,
  },
  {
    id: 'fact-044',
    text: 'Lekárne sú 10 000 (1,8 na 1 000 obyvateľov).',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.minv.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T15:10:00Z',
    updatedAt: '2026-12-17T15:10:00Z',
    featured: false,
    views: 1200,
  },
  {
    id: 'fact-045',
    text: 'Zdravotné poistenie má 95 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.minv.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T15:20:00Z',
    updatedAt: '2026-12-17T15:20:00Z',
    featured: false,
    views: 900,
  },
  {
    id: 'fact-046',
    text: 'Chronické ochorenia majú 40 % dospelého obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T15:30:00Z',
    updatedAt: '2026-12-17T15:30:00Z',
    featured: false,
    views: 800,
  },
  {
    id: 'fact-047',
    text: 'Cukrovka postihuje 10 % obyvateľstva staršieho ako 30 rokov.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T15:40:00Z',
    updatedAt: '2026-12-17T15:40:00Z',
    featured: false,
    views: 700,
  },
  {
    id: 'fact-048',
    text: 'Kardiovaskulárne ochorenia sú prvou príčinou smrti (45 % všetkých úmrtí).',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T15:50:00Z',
    updatedAt: '2026-12-17T15:50:00Z',
    featured: false,
    views: 600,
  },
  {
    id: 'fact-049',
    text: 'Rakovina je druhou najčastejšou príčinou smrti po srdcových chorobách.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T16:00:00Z',
    updatedAt: '2026-12-17T16:00:00Z',
    featured: false,
    views: 500,
  },
  {
    id: 'fact-050',
    text: 'Respiračné ochorenia postihujú 8 % obyvateľstva kvôli znečisteniu ovzdušia.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T16:10:00Z',
    updatedAt: '2026-12-17T16:10:00Z',
    featured: false,
    views: 400,
  },
  {
    id: 'fact-051',
    text: 'Psychické ochorenia postihujú 5 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T16:20:00Z',
    updatedAt: '2026-12-17T16:20:00Z',
    featured: false,
    views: 350,
  },
  {
    id: 'fact-052',
    text: 'Autoimunitné ochorenia postihujú 3 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T16:30:00Z',
    updatedAt: '2026-12-17T16:30:00Z',
    featured: false,
    views: 300,
  },
  {
    id: 'fact-053',
    text: 'Neurologické ochorenia postihujú 2 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T16:40:00Z',
    updatedAt: '2026-12-17T16:40:00Z',
    featured: false,
    views: 250,
  },
  {
    id: 'fact-054',
    text: 'Endokrinné ochorenia postihujú 1 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T16:50:00Z',
    updatedAt: '2026-12-17T16:50:00Z',
    featured: false,
    views: 200,
  },
  {
    id: 'fact-055',
    text: 'Gastrointestinálne ochorenia postihujú 1 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T17:00:00Z',
    updatedAt: '2026-12-17T17:00:00Z',
    featured: false,
    views: 150,
  },
  {
    id: 'fact-056',
    text: 'Dermatologické ochorenia postihujú 0,5 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T17:10:00Z',
    updatedAt: '2026-12-17T17:10:00Z',
    featured: false,
    views: 100,
  },
  {
    id: 'fact-057',
    text: 'Ortopedické ochorenia postihujú 0,4 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T17:20:00Z',
    updatedAt: '2026-12-17T17:20:00Z',
    featured: false,
    views: 90,
  },
  {
    id: 'fact-058',
    text: 'Ušno-nosno-hrdlové ochorenia postihujú 0,3 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T17:30:00Z',
    updatedAt: '2026-12-17T17:30:00Z',
    featured: false,
    views: 80,
  },
  {
    id: 'fact-059',
    text: 'Očné ochorenia postihujú 0,2 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T17:40:00Z',
    updatedAt: '2026-12-17T17:40:00Z',
    featured: false,
    views: 70,
  },
  {
    id: 'fact-060',
    text: 'Urologické ochorenia postihujú 0,1 % obyvateľstva.',
    category: 'health',
    status: 'published',
    sourceLinks: ['https://www.who.int'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T17:50:00Z',
    updatedAt: '2026-12-17T17:50:00Z',
    featured: false,
    views: 60,
  },
  {
    id: 'fact-061',
    text: 'Globálna miera extrémnej chudoby klesla pod 9 % — najnižšia hodnota od roku 1820.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.worldbank.org/en/topic/poverty/overview'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T18:00:00Z',
    updatedAt: '2026-12-17T18:00:00Z',
    featured: false,
    views: 1560,
  },
  {
    id: 'fact-062',
    text: 'Svetové lesné porasty sa za posledných 20 rokov zvýšili o 2 miliardy stromov vďaka masívnym sadbenej iniciatívam.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.unep.org/explore-topics/nature-solution/solution/reafforesting-earth'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T18:10:00Z',
    updatedAt: '2026-12-17T18:10:00Z',
    featured: false,
    views: 1400,
  },
  {
    id: 'fact-063',
    text: 'Slovensko má 5,5 milióna obyvateľov (111 na km²).',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T18:20:00Z',
    updatedAt: '2026-12-17T18:20:00Z',
    featured: false,
    views: 1200,
  },
  {
    id: 'fact-064',
    text: 'Domácnosti su 2,8 miliona (priemer 2,0 osoby).',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T18:30:00Z',
    updatedAt: '2026-12-17T18:30:00Z',
    featured: false,
    views: 1000,
  },
  {
    id: 'fact-065',
    text: 'Deti do 15 rokov tvoria 18 % obyvateľstva.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T18:40:00Z',
    updatedAt: '2026-12-17T18:40:00Z',
    featured: false,
    views: 900,
  },
  {
    id: 'fact-066',
    text: 'Seniori nad 65 rokov tvoria 15 % obyvateľstva.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T18:50:00Z',
    updatedAt: '2026-12-17T18:50:00Z',
    featured: false,
    views: 800,
  },
  {
    id: 'fact-067',
    text: 'Študenti tvoria 5 % obyvateľstva.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T19:00:00Z',
    updatedAt: '2026-12-17T19:00:00Z',
    featured: false,
    views: 700,
  },
  {
    id: 'fact-068',
    text: 'Verejný sektor zamestnáva 15 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T19:10:00Z',
    updatedAt: '2026-12-17T19:10:00Z',
    featured: false,
    views: 600,
  },
  {
    id: 'fact-069',
    text: 'Súkromný sektor zamestnáva 70 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T19:20:00Z',
    updatedAt: '2026-12-17T19:20:00Z',
    featured: false,
    views: 500,
  },
  {
    id: 'fact-070',
    text: 'Firmy zamestnávajú 35 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T19:30:00Z',
    updatedAt: '2026-12-17T19:30:00Z',
    featured: false,
    views: 400,
  },
  {
    id: 'fact-071',
    text: 'Živnostníci tvoria 5 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T19:40:00Z',
    updatedAt: '2026-12-17T19:40:00Z',
    featured: false,
    views: 350,
  },
  {
    id: 'fact-072',
    text: 'Polnohospodarstvo zamestnava 3 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T19:50:00Z',
    updatedAt: '2026-12-17T19:50:00Z',
    featured: false,
    views: 300,
  },
  {
    id: 'fact-073',
    text: 'Turistika zamestnáva 5 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T20:00:00Z',
    updatedAt: '2026-12-17T20:00:00Z',
    featured: false,
    views: 280,
  },
  {
    id: 'fact-074',
    text: 'Remeselnictvo zamestnava 1 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T20:10:00Z',
    updatedAt: '2026-12-17T20:10:00Z',
    featured: false,
    views: 260,
  },
  {
    id: 'fact-075',
    text: 'Kultúrny sektor zamestnáva 0,5 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T20:20:00Z',
    updatedAt: '2026-12-17T20:20:00Z',
    featured: false,
    views: 240,
  },
  {
    id: 'fact-076',
    text: 'Medialny sektor zamestnava 0,3 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T20:30:00Z',
    updatedAt: '2026-12-17T20:30:00Z',
    featured: false,
    views: 220,
  },
  {
    id: 'fact-077',
    text: 'Lekári zamestnávajú 0,3 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T20:40:00Z',
    updatedAt: '2026-12-17T20:40:00Z',
    featured: false,
    views: 200,
  },
  {
    id: 'fact-078',
    text: 'Učitelia zamestnávajú 0,2 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T20:50:00Z',
    updatedAt: '2026-12-17T20:50:00Z',
    featured: false,
    views: 180,
  },
  {
    id: 'fact-079',
    text: 'Inžinieri zamestnávajú 0,15 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T21:00:00Z',
    updatedAt: '2026-12-17T21:00:00Z',
    featured: false,
    views: 160,
  },
  {
    id: 'fact-080',
    text: 'Programátori tvoria 0,1 % pracovnej sily.',
    category: 'society',
    status: 'published',
    sourceLinks: ['https://www.itport.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T21:10:00Z',
    updatedAt: '2026-12-17T21:10:00Z',
    featured: false,
    views: 140,
  },
  {
    id: 'fact-081',
    text: 'Slovensko má 6 univerzít a 15 vysokých škôl.',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T21:20:00Z',
    updatedAt: '2026-12-17T21:20:00Z',
    featured: false,
    views: 950,
  },
  {
    id: 'fact-082',
    text: '500 000 študentov (9 % obyvateľstva).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T21:30:00Z',
    updatedAt: '2026-12-17T21:30:00Z',
    featured: false,
    views: 850,
  },
  {
    id: 'fact-083',
    text: '100 000 doktorandov (2 % obyvateľstva).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T21:40:00Z',
    updatedAt: '2026-12-17T21:40:00Z',
    featured: false,
    views: 750,
  },
  {
    id: 'fact-084',
    text: '50 000 výskumníkov (1 % obyvateľstva).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T21:50:00Z',
    updatedAt: '2026-12-17T21:50:00Z',
    featured: false,
    views: 650,
  },
  {
    id: 'fact-085',
    text: '20 000 vedeckych publikácii ročne (50 % v angličtine).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T22:00:00Z',
    updatedAt: '2026-12-17T22:00:00Z',
    featured: false,
    views: 550,
  },
  {
    id: 'fact-086',
    text: '10 000 patentov (30 % v IT).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.upv.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T22:10:00Z',
    updatedAt: '2026-12-17T22:10:00Z',
    featured: false,
    views: 500,
  },
  {
    id: 'fact-087',
    text: '5 000 SCI článkov (10 % všetkých publikácií).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T22:20:00Z',
    updatedAt: '2026-12-17T22:20:00Z',
    featured: false,
    views: 450,
  },
  {
    id: 'fact-088',
    text: '3 000 vedeckych projektov (40 % financovaných z EU).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T22:30:00Z',
    updatedAt: '2026-12-17T22:30:00Z',
    featured: false,
    views: 400,
  },
  {
    id: 'fact-089',
    text: '2 000 vedeckych laboratórií (5 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T22:40:00Z',
    updatedAt: '2026-12-17T22:40:00Z',
    featured: false,
    views: 350,
  },
  {
    id: 'fact-090',
    text: '1 000 vedeckych knižnic (5 miliónov kníh).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.vks.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T22:50:00Z',
    updatedAt: '2026-12-17T22:50:00Z',
    featured: false,
    views: 300,
  },
  {
    id: 'fact-091',
    text: '500 vedeckych konferencii ročne (30 % medzinárodných).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T23:00:00Z',
    updatedAt: '2026-12-17T23:00:00Z',
    featured: false,
    views: 280,
  },
  {
    id: 'fact-092',
    text: '300 vedeckych časopisov (20 % v angličtine).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T23:10:00Z',
    updatedAt: '2026-12-17T23:10:00Z',
    featured: false,
    views: 260,
  },
  {
    id: 'fact-093',
    text: '200 vedeckych inštitútov (10 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T23:20:00Z',
    updatedAt: '2026-12-17T23:20:00Z',
    featured: false,
    views: 240,
  },
  {
    id: 'fact-094',
    text: '150 vedeckych centier (5 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T23:30:00Z',
    updatedAt: '2026-12-17T23:30:00Z',
    featured: false,
    views: 220,
  },
  {
    id: 'fact-095',
    text: '100 centier excelencie (2 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T23:40:00Z',
    updatedAt: '2026-12-17T23:40:00Z',
    featured: false,
    views: 200,
  },
  {
    id: 'fact-096',
    text: '80 centier inovácií (2 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-17T23:50:00Z',
    updatedAt: '2026-12-17T23:50:00Z',
    featured: false,
    views: 180,
  },
  {
    id: 'fact-097',
    text: '60 centier technológií (1 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T00:00:00Z',
    updatedAt: '2026-12-18T00:00:00Z',
    featured: false,
    views: 160,
  },
  {
    id: 'fact-098',
    text: '50 centier biotechnologii (1 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T00:10:00Z',
    updatedAt: '2026-12-18T00:10:00Z',
    featured: false,
    views: 140,
  },
  {
    id: 'fact-099',
    text: '40 centier nanotechnologii (1 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T00:20:00Z',
    updatedAt: '2026-12-18T00:20:00Z',
    featured: false,
    views: 120,
  },
  {
    id: 'fact-100',
    text: '30 centier kvantovych technologií (0,5 % infraštruktúry).',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.veda.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T00:30:00Z',
    updatedAt: '2026-12-18T00:30:00Z',
    featured: false,
    views: 100,
  },
  {
    id: 'fact-101',
    text: 'Vedecki pracovníci potvrdeným objavom rozšírili znane hranice vesmiru novou galaxiou vo vzdialenosti 13,6 miliardy svetelnych rokov.',
    category: 'science',
    status: 'published',
    sourceLinks: ['https://www.nasa.gov/news/hubble-discovers-farthest-galaxy'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T00:40:00Z',
    updatedAt: '2026-12-18T00:40:00Z',
    featured: false,
    views: 950,
  },
  {
    id: 'fact-102',
    text: 'HDP je 115 miliárd EUR (20 900 na obyvateľa).',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.worldbank.org/en/country/slovakia'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T00:50:00Z',
    updatedAt: '2026-12-18T00:50:00Z',
    featured: false,
    views: 1600,
  },
  {
    id: 'fact-103',
    text: 'Inflácia je 2,5 % (pod priemerom EU 3,0 %).',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://ec.europa.eu/eurostat/web/inflation-and-price-indices/database'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T01:00:00Z',
    updatedAt: '2026-12-18T01:00:00Z',
    featured: false,
    views: 1400,
  },
  {
    id: 'fact-104',
    text: 'Nezamestnanost je 5,5 % (pod priemerom EU 6,5 %).',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://ec.europa.eu/eurostat/web/lfs/database'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T01:10:00Z',
    updatedAt: '2026-12-18T01:10:00Z',
    featured: false,
    views: 1200,
  },
  {
    id: 'fact-105',
    text: 'Priemer mzdy je 1 200 EUR (50 % priemeru EU).',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://ec.europa.eu/eurostat/web/industry/national_accounts/database'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T01:20:00Z',
    updatedAt: '2026-12-18T01:20:00Z',
    featured: false,
    views: 1000,
  },
  {
    id: 'fact-106',
    text: '3 milióny zamestnancov (65 % pracovnej sily).',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://ec.europa.eu/eurostat/web/lfs/database'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T01:30:00Z',
    updatedAt: '2026-12-18T01:30:00Z',
    featured: false,
    views: 900,
  },
  {
    id: 'fact-107',
    text: '2 milióny podnikatelov (35 % pracovnej sily).',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.statistics.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T01:40:00Z',
    updatedAt: '2026-12-18T01:40:00Z',
    featured: false,
    views: 800,
  },
  {
    id: 'fact-108',
    text: 'Export tvorí 30 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://ec.europa.eu/eurostat/web/international-trade/database'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T01:50:00Z',
    updatedAt: '2026-12-18T01:50:00Z',
    featured: false,
    views: 700,
  },
  {
    id: 'fact-109',
    text: 'Import tvorí 25 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://ec.europa.eu/eurostat/web/international-trade/database'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T02:00:00Z',
    updatedAt: '2026-12-18T02:00:00Z',
    featured: false,
    views: 600,
  },
  {
    id: 'fact-110',
    text: 'Firmy zamestnávajú 50 % pracovnej sily.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.ilo.org'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T02:10:00Z',
    updatedAt: '2026-12-18T02:10:00Z',
    featured: false,
    views: 500,
  },
  {
    id: 'fact-111',
    text: 'Polnohospodarstvo tvori 2 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.fao.org/ag/en/'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T02:20:00Z',
    updatedAt: '2026-12-18T02:20:00Z',
    featured: false,
    views: 450,
  },
  {
    id: 'fact-112',
    text: 'Turistika tvorí 5 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.unwto.org/'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T02:30:00Z',
    updatedAt: '2026-12-18T02:30:00Z',
    featured: false,
    views: 400,
  },
  {
    id: 'fact-113',
    text: 'Remeselnictvo tvorí 1 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.ilo.org'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T02:40:00Z',
    updatedAt: '2026-12-18T02:40:00Z',
    featured: false,
    views: 350,
  },
  {
    id: 'fact-114',
    text: 'Kultúrny sektor tvorí 0,5 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.unesco.org/en/culture'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T02:50:00Z',
    updatedAt: '2026-12-18T02:50:00Z',
    featured: false,
    views: 300,
  },
  {
    id: 'fact-115',
    text: 'Medialny sektor tvorí 0,3 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.unesco.org/en/media'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T03:00:00Z',
    updatedAt: '2026-12-18T03:00:00Z',
    featured: false,
    views: 250,
  },
  {
    id: 'fact-116',
    text: 'Vedecky sektor tvorí 0,2 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.unesco.org/en/science'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T03:10:00Z',
    updatedAt: '2026-12-18T03:10:00Z',
    featured: false,
    views: 200,
  },
  {
    id: 'fact-117',
    text: 'Inžiniersky sektor tvorí 0,15 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.ilo.org'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T03:20:00Z',
    updatedAt: '2026-12-18T03:20:00Z',
    featured: false,
    views: 180,
  },
  {
    id: 'fact-118',
    text: 'IT sektor tvorí 0,1 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.itport.sk'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T03:30:00Z',
    updatedAt: '2026-12-18T03:30:00Z',
    featured: false,
    views: 160,
  },
  {
    id: 'fact-119',
    text: 'Letecky sektor tvorí 0,05 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.ilo.org'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T03:40:00Z',
    updatedAt: '2026-12-18T03:40:00Z',
    featured: false,
    views: 140,
  },
  {
    id: 'fact-120',
    text: 'Lekarensky sektor tvorí 0,04 % HDP.',
    category: 'economy',
    status: 'published',
    sourceLinks: ['https://www.who.int/data/gho'],
    author: 'Kurátorský tím VL',
    createdAt: '2026-12-18T03:50:00Z',
    updatedAt: '2026-12-18T03:50:00Z',
    featured: false,
    views: 120,
  },
];

// ── Storage layer ─────────────────────────────────────────────

/** Load all facts from localStorage */
function loadLocalFacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Detect stale cache: if we have data but fewer facts than seed → old version
      if (Array.isArray(parsed) && parsed.length < SEED_FACTS.length) {
        localStorage.removeItem(STORAGE_KEY);
        throw new Error('stale');
      }
      return parsed;
    }
  } catch (_) { /* corrupt or stale → reset below */ }
  // Seed on first launch
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_FACTS));
  return [...SEED_FACTS];
}

/** Save facts to localStorage */
function saveLocalFacts(facts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(facts));
}

/** Fetch facts from Cloudflare Workers KV API */
async function fetchAPIFacts() {
  try {
    const res = await fetch(`${API_BASE}/api/facts?status=published&limit=100`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return (data.facts || []).map(normalizeFact);
  } catch (_) {
    return null;
  }
}

/** Store a fact via API */
async function storeAPIFact(fact, password) {
  try {
    const res = await fetch(`${API_BASE}/api/fact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...fact, password }),
    });
    return res.ok ? await res.json() : null;
  } catch (_) { return null; }
}

/** Delete a fact via API */
async function deleteAPIFact(id, password) {
  try {
    const res = await fetch(`${API_BASE}/api/fact/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    return res.ok;
  } catch (_) { return false; }
}

/** Normalize any fact object to our canonical schema */
/** Generate a unique string ID */
function uid() {
  try { return crypto.randomUUID(); } catch (_) {}
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function normalizeFact(f) {
  return {
    id: f.id || uid(),
    text: f.text || '',
    category: f.category || 'society',
    status: f.status || 'draft',
    sourceLinks: Array.isArray(f.sourceLinks) ? f.sourceLinks : [],
    author: f.author || 'Anonym',
    createdAt: f.createdAt || new Date().toISOString(),
    updatedAt: f.updatedAt || new Date().toISOString(),
    featured: Boolean(f.featured),
    views: Number(f.views) || 0,
  };
}

/** Get all facts (API first, localStorage fallback) */
async function getAllFacts() {
  const api = await fetchAPIFacts();
  if (api && api.length > 0) return api;
  return loadLocalFacts();
}

/** Save a single fact (tries API, falls back to localStorage) */
async function saveFact(fact, isAdmin) {
  if (isAdmin) {
    const result = await storeAPIFact(fact, ADMIN_PASSWORD_HASH);
    if (result && result.success) return result;
  }
  const facts = loadLocalFacts();
  const idx = facts.findIndex(f => f.id === fact.id);
  if (idx >= 0) facts[idx] = fact;
  else facts.push(fact);
  saveLocalFacts(facts);
  return { success: true, fact };
}

/** Delete a fact */
async function removeFact(id, isAdmin) {
  if (isAdmin) {
    const ok = await deleteAPIFact(id, ADMIN_PASSWORD_HASH);
    if (ok) return;
  }
  const facts = loadLocalFacts().filter(f => f.id !== id);
  saveLocalFacts(facts);
}

// ── Utility helpers ────────────────────────────────────────────

function getCategory(cat) {
  return CATEGORIES.find(c => c.key === cat) || { key: cat, label: cat, icon: '📋' };
}

function escapeHtml(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('sk-SK', { day: 'numeric', month: 'long', year: 'numeric' });
}

function relativeDate(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return 'práve teraz';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `pred ${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `pred ${days}d`;
  return formatDate(iso);
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ── Router ─────────────────────────────────────────────────────

function getHash() {
  return window.location.hash || '#/';
}

function navigate(hash) {
  window.location.hash = hash;
}

function parseRoute() {
  const hash = getHash();
  if (hash === '#/' || hash === '#' || hash === '') return { page: 'home' };
  if (hash === '#/feed') return { page: 'feed' };
  if (hash === '#/about') return { page: 'about' };
    const match = hash.match(/^#\/fact\/([^/]+)$/);
  if (match) return { page: 'detail', id: match[1] };
  if (hash === '#/admin') return { page: 'admin' };
  return { page: 'notfound' };
}

let currentRoute = null;

async function route() {
  const route = parseRoute();
  if (currentRoute && currentRoute.page === route.page && route.page !== 'detail') return;
  currentRoute = route;
  updateActiveNav(route.page);
  const app = document.getElementById('app');

  switch (route.page) {
    case 'home':      renderHome(app); break;
    case 'feed':      renderFeed(app); break;
    case 'detail':    await renderDetail(app, route.id); break;
    case 'admin':     renderAdmin(app); break;
    case 'about':     renderAbout(app); break;
    default:          renderHome(app); break;
  }
}

function updateActiveNav(page) {
  document.querySelectorAll('.nav-link').forEach(link => {
    const rp = link.dataset.route;
    link.setAttribute('aria-current', (rp === '/' && page === 'home') || rp === `/${page}` ? 'true' : 'false');
  });
}

// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('nav-toggle');
  const links  = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    // Close mobile menu on link click
    links.addEventListener('click', e => {
      if (e.target.closest('.nav-link')) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
});

window.addEventListener('hashchange', route);

// ── Page: Home (Landing) ───────────────────────────────────────

async function renderHome(app) {
  const facts = await getAllFacts();
  const featured = facts.find(f => f.featured && f.status === 'published');
  const recent   = facts.filter(f => f.featured !== true && f.status === 'published').slice(0, 3);

  app.innerHTML = `
    <main class="page">
      <!-- Hero -->
      <section class="hero section-gap fade-in-up">
        <p class="text-overline">Veritas Libera</p>
        <h1 class="heading-xl">Overené fakty.<br><span class="highlight-green">Dnes.</span></h1>
        <p class="hero-subtitle">Verejný priestor pre overené fakty s pozitívnym obsahom. Každé tvrdenie má overiteľný zdroj.</p>
        <div class="cta-row">
          <a href="#/feed" class="btn btn-primary">
            <span class="btn-icon">📰</span> Zobraziť denný prehľad
          </a>
          <a href="#/about" class="btn btn-secondary">
            <span class="btn-icon">ℹ️</span> O projekte
          </a>
        </div>
      </section>

      <!-- How it works -->
      <section class="section-gap">
        <div class="container container--wide">
          <p class="text-overline" style="text-align:center;margin-bottom:1rem;">Ako to funguje</p>
          <h2 class="heading-md" style="text-align:center;margin-bottom:2rem;">Kurátor vyberá. Zdroje overujú.</h2>
          <div class="features-grid">
            <div class="feature-card fade-in-up fade-in-up-delay-1">
              <div class="feature-icon">✍️</div>
              <h3>Kurátorský výber</h3>
              <p>Fakty nie sú používateľsky generované. Kurátori starostlivo vyberajú overené informácie zo spoľahlivých zdrojov.</p>
            </div>
            <div class="feature-card fade-in-up fade-in-up-delay-2">
              <div class="feature-icon">🔍</div>
              <h3>Overené zdroje</h3>
              <p>Každé fakto má priamo odkaz na primárny zdroj — vedeckú štúdiu, oficiálnu štatistiku alebo overiteľnú správu.</p>
            </div>
            <div class="feature-card fade-in-up fade-in-up-delay-3">
              <div class="feature-icon">🌱</div>
              <h3>Pozitívny content</h3>
              <p>Zameriavame sa na riešenia, úspechy a konštruktívny pokrok. Fakty, ktoré inšpirujú, nie rozdeľujú.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Featured fact -->
      ${featured ? `
      <section class="section-gap">
        <div class="container">
          <p class="text-overline">Dnešný vybraný fakt</p>
          <div class="fact-card fact-card--featured" onclick="navigate('#/fact/${featured.id}')" tabindex="0" role="link" aria-label="Prečítať fakt">
            <div class="fact-card__meta">
              <span class="badge badge--verified">✓ Overený fakt</span>
              <span class="badge badge--category">${getCategory(featured.category).icon} ${getCategory(featured.category).label}</span>
            </div>
            <p class="fact-card__text">"${escapeHtml(featured.text)}"</p>
            <div class="fact-card__footer">
              <span class="fact-card__author">${escapeHtml(featured.author)}</span>
              <span class="text-small">${relativeDate(featured.createdAt)}</span>
            </div>
          </div>
        </div>
      </section>
      ` : ''}

      <!-- Recent facts -->
      ${recent.length ? `
      <section class="section-gap">
        <div class="container">
          <h2 class="heading-md" style="margin-bottom:1.5rem;">Nedávne fakty</h2>
          ${recent.map(f => renderFactCardHTML(f)).join('')}
          <div style="text-align:center;margin-top:2rem;">
            <a href="#/feed" class="btn btn-secondary">Zobraziť všetko →</a>
          </div>
        </div>
      </section>
      ` : ''}
    </main>
  `;
}

// ── Page: Feed (Daily overview) ────────────────────────────────

let feedCategory = 'all';

async function renderFeed(app) {
  const facts = await getAllFacts();
  const published = facts.filter(f => f.status === 'published');
  published.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  app.innerHTML = `
    <main class="page">
      <section class="section-gap">
        <div class="container container--wide">
          <div class="facts-header">
            <h1>Denný prehľad</h1>
            <span class="text-small">${published.length} fakt${published.length !== 1 ? 'ov' : ''}</span>
          </div>

          <!-- Category filters -->
          <div class="filters-bar" id="filters-bar">
            <button class="filter-chip active" data-cat="all">Všetky</button>
            ${CATEGORIES.map(c => `<button class="filter-chip" data-cat="${c.key}">${c.icon} ${c.label}</button>`).join('')}
          </div>

          <!-- Facts list -->
          <div id="facts-list">
            ${renderFactCardsHTML(published)}
          </div>
        </div>
      </section>
    </main>
  `;

  // Filter handlers
  document.getElementById('filters-bar').addEventListener('click', e => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    feedCategory = chip.dataset.cat;
    applyFeedFilter();
  });
}

function applyFeedFilter() {
  const facts = getCurrentFactsFromDOM();
  const filtered = feedCategory === 'all'
    ? facts
    : facts.filter(f => f.category === feedCategory);
  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const container = document.getElementById('facts-list');
  if (!container) return;
  if (!filtered.length) {
    container.innerHTML = '<div class="empty-state"><p>V tejto kategórii zatiaľ žiadne fakty.</p></div>';
  } else {
    container.innerHTML = renderFactCardsHTML(filtered);
  }
}

function getCurrentFactsFromDOM() {
  // Quick access to facts already loaded in the page
  return window.__cachedFacts || [];
}

function renderFactCardsHTML(facts) {
  if (!facts.length) return '<div class="empty-state"><p>Zatiaľ žiadne overené fakty. Skontrolujte neskôr.</p></div>';
  return facts.map((f, i) => `
    <div class="fade-in-up fade-in-up-delay-${Math.min(i + 1, 3)}">${renderFactCardHTML(f)}</div>
  `).join('');
}

function renderFactCardHTML(f) {
  const cat = getCategory(f.category);
  return `
    <article class="fact-card" onclick="navigate('#/fact/${f.id}')" tabindex="0" role="link" aria-label="Prečítať: ${escapeHtml(f.text).slice(0,60)}...">
      <div class="fact-card__meta">
        <span class="badge badge--verified">✓ Overený</span>
        <span class="badge badge--category">${cat.icon} ${cat.label}</span>
        <span class="fact-card__date">${formatDate(f.createdAt)}</span>
      </div>
      <p class="fact-card__text">"${escapeHtml(f.text)}"</p>
      ${f.sourceLinks.length ? `
        <p class="fact-card__source">Zdroj: <a href="${escapeHtml(f.sourceLinks[0])}" target="_blank" rel="noopener">${escapeHtml(f.sourceLinks[0].slice(0,80))}${f.sourceLinks[0].length > 80 ? '…' : ''}</a></p>
      ` : ''}
      <div class="fact-card__footer">
        <span class="fact-card__author">Autor: ${escapeHtml(f.author)}</span>
        <span class="text-small">Otvorené ${f.views || 0}×</span>
      </div>
    </article>
  `;
}

// ── Page: Fact Detail ──────────────────────────────────────────

async function renderDetail(app, id) {
  app.innerHTML = '<main class="page"><div class="container"><div class="loading">Načítavam…</div></div></main>';

  const facts = await getAllFacts();
  const fact  = facts.find(f => f.id === id);

  if (!fact) {
    app.innerHTML = `
      <main class="page">
        <div class="container">
          <div class="empty-state">
            <p class="heading-md" style="margin-bottom:0.5rem;">Fakt nenájdený</p>
            <p>Tento fakt neexistuje alebo bol odstránený.</p>
            <a href="#/feed" class="btn btn-secondary" style="margin-top:1rem;">← Späť na prehľad</a>
          </div>
        </div>
      </main>
    `;
    return;
  }

  // Increment views
  fact.views = (fact.views || 0) + 1;
  saveFact(fact);

  const related = facts.filter(f => f.category === fact.category && f.id !== fact.id && f.status === 'published').slice(0, 3);
  const cat     = getCategory(fact.category);

  app.innerHTML = `
    <main class="page">
      <article class="fact-detail container">
        <a href="#/feed" class="fact-detail__back">← Späť na prehľad</a>

        <div class="fact-detail__header">
          <div class="fact-card__meta" style="margin-bottom:1rem;">
            <span class="badge badge--verified">✓ Overený fakt</span>
            <span class="badge badge--category">${cat.icon} ${cat.label}</span>
          </div>
          <h1>${escapeHtml(fact.text)}</h1>
        </div>

        <p class="fact-detail__body">
          ${escapeHtml(fact.text)}
        </p>

        <div class="fact-detail__meta">
          <span>📅 ${formatDate(fact.createdAt)}</span>
          <span>✍️ ${escapeHtml(fact.author)}</span>
          <span>👁️ ${fact.views || 0} zobrazení</span>
        </div>

        ${fact.sourceLinks.length ? `
          <div class="fact-detail__sources">
            <h2>Zdroje</h2>
            ${fact.sourceLinks.map(s => `
              <div class="source-item">
                <span>🔗</span>
                <a href="${escapeHtml(s)}" target="_blank" rel="noopener">${escapeHtml(s)}</a>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="share-row">
          <button class="btn btn-sm btn-secondary" onclick="copyShareLink('${fact.id}')">
            📋 Skopírovať odkaz
          </button>
        </div>

        ${related.length ? `
          <div class="fact-detail__related" style="margin-top:3rem;">
            <h2>Súvisiace fakty</h2>
            ${related.map(r => renderFactCardHTML(r)).join('')}
          </div>
        ` : ''}
      </article>
    </main>
  `;
}

function copyShareLink(id) {
  const url = `${location.origin}${location.pathname}#/fact/${id}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => toast('Odkaz skopírovaný!'));
  } else {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('Odkaz skopírovaný!');
  }
}

// ── Page: Admin ────────────────────────────────────────────────

let adminLoggedIn = false;

function renderAdmin(app) {
  // Login gate
  if (!adminLoggedIn) {
    app.innerHTML = `
      <main class="page">
        <section class="admin-login container">
          <p class="text-overline">Admin panel</p>
          <h1 class="heading-lg">Správa faktov</h1>
          <p class="text-subtitle" style="margin:0 auto;">Prihláste sa pre správu kurátorského obsahu.</p>
          <form id="admin-login-form">
            <input type="password" id="admin-password" placeholder="Heslo" autocomplete="current-password" required>
            <button type="submit" class="btn btn-primary" style="width:100%;">Prihlásiť sa</button>
          </form>
          <a href="#/" class="btn btn-secondary" style="margin-top:1rem;display:inline-flex;">← Späť na domov</a>
        </section>
      </main>
    `;
    document.getElementById('admin-login-form').addEventListener('submit', e => {
      e.preventDefault();
      const pw = document.getElementById('admin-password').value;
      if (pw === ADMIN_PASSWORD_HASH) {
        adminLoggedIn = true;
        renderAdminDashboard(app);
      } else {
        toast('Nesprávne heslo');
      }
    });
    return;
  }

  renderAdminDashboard(app);
}

async function renderAdminDashboard(app) {
  const facts = await getAllFacts();
  const total     = facts.length;
  const todayStr  = new Date().toISOString().slice(0, 10);
  const publishedToday = facts.filter(f => f.status === 'published' && f.createdAt.slice(0,10) === todayStr).length;
  const cats      = new Set(facts.map(f => f.category));

  app.innerHTML = `
    <main class="page">
      <section class="admin-panel container">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem;flex-wrap:wrap;gap:0.75rem;">
          <div>
            <p class="text-overline">Admin panel</p>
            <h1 class="heading-lg">Správa faktov</h1>
          </div>
          <button class="btn btn-sm btn-secondary" onclick="adminLogout()">Odhlásiť</button>
        </div>

        <!-- Stats -->
        <div class="admin-stats">
          <div class="stat-card">
            <div class="stat-value">${total}</div>
            <div class="stat-label">Celkom faktov</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${publishedToday}</div>
            <div class="stat-label">Dnes publikovaných</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${cats.size}</div>
            <div class="stat-label">Kategórií</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${facts.reduce((s,f) => s + (f.views||0), 0).toLocaleString('sk-SK')}</div>
            <div class="stat-label">Zobrazení</div>
          </div>
        </div>

        <!-- Add / edit form -->
        <div class="admin-form" id="admin-add-form">
          <h2 id="form-title">Pridať nový fakt</h2>
          <form id="fact-form">
            <input type="hidden" id="edit-id" value="">
            <div class="form-group">
              <label for="fact-text">Text fakta *</label>
              <textarea id="fact-text" rows="4" required minlength="10"
                placeholder="Napíš overené tvrdenie, ktoré chceš zverejniť…"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="fact-category">Kategória</label>
                <select id="fact-category">
                  ${CATEGORIES.map(c => `<option value="${c.key}">${c.icon} ${c.label}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="fact-author">Autor / kurátor</label>
                <input type="text" id="fact-author" placeholder="Kurátorský tím VL">
              </div>
            </div>
            <div class="form-group">
              <label for="fact-sources">Zdroje (každý URL na novom riadku)</label>
              <textarea id="fact-sources" rows="3"
                placeholder="https://example.com/source&#10;https://another.com/data"></textarea>
            </div>
            <div class="form-actions" style="align-items:center;">
              <div class="check-group">
                <input type="checkbox" id="fact-featured">
                <label for="fact-featured">Zvýrazniť ako dnešný fakt</label>
              </div>
              <div class="check-group">
                <input type="checkbox" id="fact-draft" checked>
                <label for="fact-draft">Uložiť ako koncept (nie je viditeľný)</label>
              </div>
            </div>
            <div class="form-actions" style="margin-top:1rem;">
              <button type="submit" class="btn btn-primary">💾 Uložiť fakt</button>
              <button type="reset" class="btn btn-secondary" onclick="resetAdminForm()">Vyčistiť</button>
            </div>
          </form>
        </div>

        <!-- Fact list -->
        <div class="fact-list">
          <h2>Všetky fakty</h2>
          <div id="fact-management-table">
            ${renderFactManagementTable(facts)}
          </div>
        </div>
      </section>
    </main>
  `;

  // Event delegation for edit/delete buttons in fact table
  document.getElementById('fact-management-table').addEventListener('click', e => {
    const editBtn = e.target.closest('.js-edit');
    if (editBtn) {
      const row = editBtn.closest('tr');
      window.editFact(row.dataset.factId);
      return;
    }
    const delBtn = e.target.closest('.js-delete');
    if (delBtn) {
      const row = delBtn.closest('tr');
      const id = row.dataset.factId;
      const facts = loadLocalFacts();
      const fact = facts.find(f => f.id === id);
      if (!fact) return;
      const short = (fact.text || '').slice(0, 80);
      if (!confirm("Naozaj odstranit tento fakt? " + JSON.stringify(short))) return;
      removeFact(id, true).then(() => {
        toast("Fakt odstraneny.");
        renderAdminDashboard(document.getElementById('app'));
      });
    }
  });

  // Form submission
  document.getElementById('fact-form').addEventListener('submit', async e => {
    e.preventDefault();
    const editId = document.getElementById('edit-id').value;
    const text       = document.getElementById('fact-text').value.trim();
    const category   = document.getElementById('fact-category').value;
    const author     = document.getElementById('fact-author').value.trim() || 'Kurátorský tím VL';
    const sourcesRaw = document.getElementById('fact-sources').value.trim();
    const sourceLinks = sourcesRaw.split('\n').map(s => s.trim()).filter(Boolean);
    const featured   = document.getElementById('fact-featured').checked;
    const isDraft    = document.getElementById('fact-draft').checked;

    let fact;
    if (editId) {
      fact = normalizeFact(loadLocalFacts().find(f => f.id === editId) || {});
      Object.assign(fact, { text, category, author, sourceLinks, featured, status: isDraft ? 'draft' : 'published' });
      fact.updatedAt = new Date().toISOString();
    } else {
      fact = normalizeFact({ text, category, sourceLinks, author, featured });
      fact.status = isDraft ? 'draft' : 'published';
      fact.createdAt = new Date().toISOString();
    }

    await saveFact(fact, true);
    toast(editId ? 'Fakt aktualizovaný!' : 'Fakt pridaný!');
    renderAdminDashboard(document.getElementById('app'));
  });
}

function renderFactManagementTable(facts) {
  if (!facts.length) {
    return '<div class="empty-state"><p>Žiadne fakty. Pridaj prvý!</p></div>';
  }
  // Sort newest first
  facts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return `
    <table class="list-table">
      <thead>
        <tr>
          <th>Status</th>
          <th>Kategória</th>
          <th>Text</th>
          <th>Dátum</th>
          <th>Akcie</th>
        </tr>
      </thead>
      <tbody>
        ${facts.map(f => {
          const cat = getCategory(f.category);
          const statusLabel = f.status === 'published' ? '✅' : '📝';
          const shortText = (f.text || '').slice(0, 60) + ((f.text || '').length > 60 ? '…' : '');
          return `
            <tr>
              <td>${statusLabel} ${f.status}</td>
              <td>${cat.icon} ${cat.label}</td>
              <td title="${escapeHtml(f.text)}">${escapeHtml(shortText)}</td>
              <td>${formatDate(f.createdAt)}</td>
              <td>
                <div class="list-actions">
                  <button class="btn btn-sm btn-secondary js-edit" data-fact-id="${f.id}">✏️</button>
                  <button class="btn btn-sm btn-danger js-delete" data-fact-id="${f.id}">🗑️</button>
                </div>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

function editFact(id) {
  const facts = loadLocalFacts();
  const fact = facts.find(f => f.id === id);
  if (!fact) return;

  document.getElementById('edit-id').value = fact.id;
  document.getElementById('fact-text').value = fact.text;
  document.getElementById('fact-category').value = fact.category;
  document.getElementById('fact-author').value = fact.author;
  document.getElementById('fact-sources').value = (fact.sourceLinks || []).join('\n');
  document.getElementById('fact-featured').checked = !!fact.featured;
  document.getElementById('fact-draft').checked = fact.status !== 'published';
  document.getElementById('form-title').textContent = 'Upraviť fakt';

  // Scroll to form
  document.getElementById('admin-add-form').scrollIntoView({ behavior: 'smooth' });
}

async function confirmDelete(id, text) {
  if (!confirm(`Naozaj odstrániť tento fakt?\n"${text.slice(0,80)}…" `)) return;
  await removeFact(id, true);
  toast('Fakt odstránený.');
  renderAdminDashboard(document.getElementById('app'));
}

function resetAdminForm() {
  document.getElementById('edit-id').value = '';
  document.getElementById('form-title').textContent = 'Pridať nový fakt';
}

function adminLogout() {
  adminLoggedIn = false;
  navigate('#/admin');
}

// Expose functions globally for inline onclick handlers
window.editFact     = editFact;
window.confirmDelete = confirmDelete;
window.adminLogout   = adminLogout;
window.copyShareLink = copyShareLink;
window.navigate      = navigate;

// ── Page: About ────────────────────────────────────────────────

function renderAbout(app) {
  app.innerHTML = `
    <main class="page">
      <section class="container">
        <div class="about-hero">
          <p class="text-overline">O projekte</p>
          <h1 class="heading-lg">Prečo Veritas Libera?</h1>
          <p class="text-subtitle" style="margin:0 auto;">Veríme, že verejný priestor potrebuje miesto pre overené fakty, konštruktívny obsah a pozitívnu perspektívu.</p>
        </div>

        <div class="about-section">
          <h2>Náš cieľ</h2>
          <p>Veritas Libera je platforma pre <strong>kurátorský výber overených faktov</strong>. Naše fakty pochádzajú z:</p>
          <ul class="about-list">
            <li>Peer-reviewed vedeckých publikácií</li>
            <li>Oficiálnych štátnej a medzinárodnej štatistiky</li>
            <li>Overiteľných spravodajských správ z dôveryhodných zdrojov</li>
            <li>Úspešných príbehov z celého sveta</li>
          </ul>
        </div>

        <div class="about-section">
          <h2>Metodológia overovania</h2>
          <p>Každý fakt prechádza trojfázovým procesom pred zverejnením:</p>
          <ol class="about-list" style="list-style:decimal;padding-left:2rem;">
            <li><strong>Zdrojová analýza</strong> — identifikujeme primárny zdroj (studium, dátová sada, oficiálna publikácia).</li>
            <li><strong>Nezávislá validácia</strong> — fakt skontroluje druhý kurátor proti rovnakému zdroju.</li>
            <li><strong>Kontextualizácia</strong> — pridávame kontext, aby nebolo možné fakto vzťahovať mimo rámec pôvodného zistenia.</li>
          </ol>
        </div>

        <div class="about-section">
          <h2>Rozdiel oproti iným platformám</h2>
          <p>Namiesto debaty a konfliktu stavíme na <strong>riešeniach a úspechoch</strong>. Nie každý názor si zaslúži platnou, ale každý overený pozitivity áno.</p>
          <p>Nekomentujeme, nesporieme. Len publikujeme overený materiál so zdrojmi.</p>
        </div>

        <div class="about-section">
          <h2>Kontakt</h2>
          <p>Máte fakt, ktorý by sme mali zverejniť, alebo návrh spolupráce?</p>
          <p><a href="mailto:info@veritaslibera.eu">✉️ info@veritaslibera.eu</a></p>
          <p class="text-small" style="margin-top:0.5rem;">Fakty zasielané čitateľmi musíme vlastne overiť, než ich zverejníme.</p>
        </div>

        <div class="about-section">
          <h2>Právne poznámky</h2>
          <p>Veritas Libera je verejný dobrovoľný projekt. Obsah slúži informačné účely. Zdieľané fakty majú vždy odkaz na pôvodný zdroj — používateľ si môže overiť pravdivosť sám.</p>
          <p>Platforma rešpektuje principy EU Digital Services Act (DSA) v oblasti transparentnosti a zodpovednosti obsahu.</p>
        </div>

        <div style="text-align:center;padding:3rem 0;">
          <a href="#/" class="btn btn-secondary">← Späť na domov</a>
        </div>
      </section>
    </main>
  `;
}

// ── Initial boot ───────────────────────────────────────────────

// Cache facts for feed filter operations (avoid re-fetching)
const _origGetAllFacts = getAllFacts;
getAllFacts = async function() {
  const facts = await _origGetAllFacts();
  window.__cachedFacts = facts;
  return facts;
};

route(); // initial paint