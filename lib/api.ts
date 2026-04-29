const SUPABASE_URL  = process.env.EXPO_PUBLIC_SUPABASE_URL  ?? '';
const SUPABASE_KEY  = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
const FRED_API_KEY  = process.env.EXPO_PUBLIC_FRED_API_KEY ?? '';

const isWeb = typeof document !== 'undefined';

export interface QuoteData {
  id: string;
  value: number;
  change: number;
  changePercent: number;
  previousClose: number;
}

export interface FearGreedData {
  score: number;
  rating: string;
  previousClose: number;
}

export interface AdvanceDecline {
  advance: number;
  decline: number;
  unchanged: number;
}

export interface InvestorData {
  value: number;
  date: string;
}

export interface GlobalMarketData {
  quotes: Record<string, QuoteData>;
  fearGreed: FearGreedData | null;
  fredData: Record<string, QuoteData>;
  fetchedAt: string;
}

export interface KoreaMarketData {
  quotes: Record<string, QuoteData>;
  advanceDecline: Record<string, AdvanceDecline>;
  investorData: Record<string, InvestorData>;
  fetchedAt: string;
}

// ── Edge Function 호출 (웹 CORS 우회) ──────────────────────────
async function fetchEdgeFunction<T>(path: string): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${path}`, {
    headers: {
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
    },
  });
  if (!res.ok) throw new Error(`Edge function error: ${res.status}`);
  return res.json();
}

// ── Yahoo Finance ───────────────────────────────────────────────
const YAHOO_SYMBOLS = [
  '^DJI', '^GSPC', '^IXIC', '^RUT', '^SOX',
  '^VIX', '^IRX', '^TNX',
  'DX-Y.NYB', 'KRW=X', 'CL=F', 'GC=F',
  '^KS11', '^KQ11',
];

const SYMBOL_TO_ID: Record<string, string> = {
  '^DJI':     'dji',
  '^GSPC':    'gspc',
  '^IXIC':    'ixic',
  '^RUT':     'rut',
  '^SOX':     'sox',
  '^VIX':     'vix',
  '^IRX':     'us2y',
  '^TNX':     'us10y',
  'DX-Y.NYB': 'dxy',
  'KRW=X':    'usdkrw',
  'CL=F':     'wti',
  'GC=F':     'gold',
  '^KS11':    'kospi',
  '^KQ11':    'kosdaq',
};

async function fetchYahoo(): Promise<Record<string, QuoteData>> {
  const symbols = YAHOO_SYMBOLS.join(',');
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbols)}&fields=regularMarketPrice,regularMarketChange,regularMarketChangePercent,regularMarketPreviousClose`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  if (!res.ok) throw new Error('Yahoo fetch failed');
  const json = await res.json();
  const result: Record<string, QuoteData> = {};
  for (const q of json?.quoteResponse?.result ?? []) {
    const id = SYMBOL_TO_ID[q.symbol];
    if (id) {
      result[id] = {
        id,
        value:         q.regularMarketPrice ?? 0,
        change:        q.regularMarketChange ?? 0,
        changePercent: q.regularMarketChangePercent ?? 0,
        previousClose: q.regularMarketPreviousClose ?? 0,
      };
    }
  }
  return result;
}

// ── FRED ────────────────────────────────────────────────────────
const FRED_SERIES: { id: string; indicatorId: string }[] = [
  { id: 'DFII10',       indicatorId: 'tips10y' },
  { id: 'BAMLH0A0HYM2', indicatorId: 'hy_spread' },
];

async function fetchFred(): Promise<Record<string, QuoteData>> {
  if (!FRED_API_KEY) return {};
  const results = await Promise.allSettled(
    FRED_SERIES.map(async ({ id, indicatorId }) => {
      const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${id}&api_key=${FRED_API_KEY}&file_type=json&limit=2&sort_order=desc`;
      const res  = await fetch(url);
      const json = await res.json();
      const obs  = json.observations ?? [];
      const curr = parseFloat(obs[0]?.value ?? 'NaN');
      const prev = parseFloat(obs[1]?.value ?? 'NaN');
      if (isNaN(curr)) return null;
      return { indicatorId, data: { id: indicatorId, value: curr, change: curr - prev, changePercent: ((curr - prev) / Math.abs(prev)) * 100, previousClose: prev } satisfies QuoteData };
    })
  );
  const out: Record<string, QuoteData> = {};
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value) out[r.value.indicatorId] = r.value.data;
  }
  return out;
}

// ── CNN Fear & Greed ────────────────────────────────────────────
async function fetchFearGreed(): Promise<FearGreedData | null> {
  try {
    const url = 'https://production.dataviz.cnn.io/index/fearandgreed/graphdata';
    const res  = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const json = await res.json();
    const fg   = json?.fear_and_greed;
    if (!fg) return null;
    return { score: Math.round(fg.score), rating: fg.rating, previousClose: Math.round(fg.previous_close) };
  } catch {
    return null;
  }
}

// ── Naver 등락 ──────────────────────────────────────────────────
async function fetchAdvanceDecline(market: 'KOSPI' | 'KOSDAQ'): Promise<AdvanceDecline | null> {
  try {
    const url = `https://m.stock.naver.com/api/index/${market}/basic`;
    const res  = await fetch(url);
    const json = await res.json();
    return {
      advance:   json.risingCount   ?? 0,
      decline:   json.fallingCount  ?? 0,
      unchanged: json.unchangedCount ?? 0,
    };
  } catch {
    return null;
  }
}

// ── Public API ──────────────────────────────────────────────────
export async function fetchGlobalMarket(): Promise<GlobalMarketData> {
  if (isWeb && SUPABASE_URL) {
    try {
      return await fetchEdgeFunction<GlobalMarketData>('global-market');
    } catch { /* fall through */ }
  }

  const [yahooResult, fredResult, fearGreedResult] = await Promise.allSettled([
    fetchYahoo(),
    fetchFred(),
    fetchFearGreed(),
  ]);

  const yahoo    = yahooResult.status    === 'fulfilled' ? yahooResult.value    : {};
  const fred     = fredResult.status     === 'fulfilled' ? fredResult.value     : {};
  const fearGreed = fearGreedResult.status === 'fulfilled' ? fearGreedResult.value : null;

  const globalIds = ['dji','gspc','ixic','rut','sox','vix','us2y','us10y','dxy','usdkrw','wti','gold'];
  const quotes: Record<string, QuoteData> = {};
  for (const id of globalIds) {
    if (yahoo[id]) quotes[id] = yahoo[id];
  }

  return { quotes, fearGreed, fredData: fred, fetchedAt: new Date().toISOString() };
}

export async function fetchKoreaMarket(): Promise<KoreaMarketData> {
  if (isWeb && SUPABASE_URL) {
    try {
      return await fetchEdgeFunction<KoreaMarketData>('korea-market');
    } catch { /* fall through */ }
  }

  const [yahooResult, kospiAdv, kosdaqAdv] = await Promise.allSettled([
    fetchYahoo(),
    fetchAdvanceDecline('KOSPI'),
    fetchAdvanceDecline('KOSDAQ'),
  ]);

  const yahoo = yahooResult.status === 'fulfilled' ? yahooResult.value : {};
  const quotes: Record<string, QuoteData> = {};
  if (yahoo['kospi'])  quotes['kospi']  = yahoo['kospi'];
  if (yahoo['kosdaq']) quotes['kosdaq'] = yahoo['kosdaq'];

  const advanceDecline: Record<string, AdvanceDecline> = {};
  if (kospiAdv.status  === 'fulfilled' && kospiAdv.value)  advanceDecline['kospi_adv']  = kospiAdv.value;
  if (kosdaqAdv.status === 'fulfilled' && kosdaqAdv.value) advanceDecline['kosdaq_adv'] = kosdaqAdv.value;

  return { quotes, advanceDecline, investorData: {}, fetchedAt: new Date().toISOString() };
}
