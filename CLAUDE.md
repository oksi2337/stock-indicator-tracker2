# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npx expo start                    # dev server (Expo Go / simulator)
npx expo start --ios
npx expo start --android
npx tsc --noEmit                  # type-check (no test suite)

# Deploy Supabase edge functions (requires Supabase CLI)
npx supabase functions deploy global-market
npx supabase functions deploy korea-market
```

## Environment Variables

Copy `.env.example` → `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_FRED_API_KEY=...     # required for TIPS 10Y / HY Spread data
```

If Supabase vars are missing, `isSupabaseConfigured = false` in `lib/supabase.ts` — snapshot save/history features are silently disabled. App runs in read-only market data mode.

## Architecture

**Stack**: Expo SDK 54 + Expo Router v4 + TanStack React Query v5 + Supabase (auth + DB)

**Path alias**: `@/*` → project root (`tsconfig.json`)

### Navigation

4-tab layout under `app/(tabs)/`: **홈** (`index`) → **글로벌** → **한국** → **기록** (`history`).  
Additional screens: `app/(auth)/login` (modal) and `app/snapshot-detail` (full-screen, `headerShown: false`).

### Data Flow

```
React Query hooks  →  lib/api.ts  →  Supabase Edge Functions (CORS proxy, web only)
                                  →  Yahoo Finance / FRED / CNN / Naver (native direct, always fallback)
```

- **Web**: tries Supabase edge functions first; falls through to direct fetch on error.
- **Native**: always direct fetch.
- `staleTime` / `refetchInterval`: 15 min for market data, 30 s for snapshots.

### Key Data Types (`lib/api.ts`)

| Type | Shape |
|------|-------|
| `QuoteData` | `{ id, value, change, changePercent, previousClose }` |
| `GlobalMarketData` | `{ quotes, fearGreed, fredData, fetchedAt }` |
| `KoreaMarketData` | `{ quotes, advanceDecline, investorData, fetchedAt }` |
| `FearGreedData` | `{ score, rating, previousClose }` |
| `AdvanceDecline` | `{ advance, decline, unchanged }` |

`KoreaMarketData.advanceDecline` keys are **`kospi_adv`** and **`kosdaq_adv`** — not `kospi`/`kosdaq`.

### Hooks (`hooks/`)

| Hook | Purpose |
|------|---------|
| `useGlobalMarket()` | Fetches 15 global indicators |
| `useKoreanMarket()` | Fetches 8 Korean market indicators |
| `useSnapshots(tab)` | Lists saved snapshots filtered by `tab`; disabled when not configured |
| `useSaveSnapshot()` | Mutation — saves snapshot, invalidates query cache |
| `useDeleteSnapshot()` | Mutation — deletes by ID, invalidates query cache |

### Indicators (`constants/indicators.ts`)

23 total: 15 global + 8 Korea. Each has `id`, `group`, `tab`, `source`, `unit`, `decimals`.

`IndicatorGroup` values: `stocks` | `volatility` | `bonds` | `currency` | `kr_index` | `kr_advance` | `kr_investor`

```
SNAPSHOT_PREVIEW_GLOBAL = ['gspc', 'vix', 'usdkrw']
SNAPSHOT_PREVIEW_KOREA  = ['kospi', 'kosdaq']
```

These control which indicators appear as diff previews in snapshot timeline cards.

### Snapshot Data Shape (stored in `data` JSONB column)

- Global: `{ tab: 'global', quotes, fredData, fearGreed, fetchedAt }`
- Korea: `{ tab: 'korea', quotes, advanceDecline, investorData, fetchedAt }`

Supabase table: `snapshots { id, user_id, created_at, label, data }` with RLS `user_id = auth.uid()`. Queries always filter by `data->>tab`.

### Design System (`constants/theme.ts`)

**Single light mode only — no dark mode, no ThemeContext.** All components import `Colors`, `Font`, `Spacing`, `Radius`, `Shadow` directly.

| Token | Value |
|-------|-------|
| Brand (Misty Mint) | `#A8D8C8` |
| Positive / 상승 | `#FF8E72` (Coral) |
| Negative / 하락 | `#7BA7C4` (Dusty Blue) |
| Background | `#FAF7F2` (Warm Ivory) |

All indicator numbers use `fontVariant: ['tabular-nums']`. Large numbers use `adjustsFontSizeToFit + numberOfLines={1}`.

### Fonts

7 custom fonts in `assets/fonts/`: Pretendard (Regular/Medium/SemiBold/Bold/ExtraBold) + GmarketSans (Medium/Bold). Loaded in `app/_layout.tsx` via `useFonts()`. If files are missing, app falls through to system fonts — it won't hang on splash.

- Pretendard: https://github.com/orioncactus/pretendard
- GmarketSans: https://corp.gmarket.com/fonts/

### Edge Functions (`supabase/functions/`, Deno)

- `global-market`: fetches Yahoo (12 symbols) + FRED (TIPS 10Y, HY Spread) + CNN Fear & Greed. 15-min cache header.
- `korea-market`: fetches Yahoo (KOSPI, KOSDAQ) + Naver advance/decline. 15-min cache header.

### Formatting (`lib/format.ts`)

Key helpers: `formatValue`, `formatChange`, `formatChangePercent`, `formatTimestamp` (Korean locale), `fearGreedLabel`, `fearGreedColor`, `formatKRW` (조/만 Korean units).
