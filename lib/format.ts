export function formatValue(value: number | undefined | null, unit: string, decimals: number): string {
  if (value == null) return '—';
  const formatted = value.toLocaleString('ko-KR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (unit === '$')   return `$${formatted}`;
  if (unit === '원')  return `${formatted}원`;
  if (unit === '%')   return `${formatted}%`;
  if (unit === 'pt')  return formatted;
  if (unit === '억원') return `${formatted}억`;
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatChange(change: number | undefined | null, decimals: number): string {
  if (change == null) return '—';
  const abs = Math.abs(change).toLocaleString('ko-KR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return change >= 0 ? `+${abs}` : `-${abs}`;
}

export function formatChangePercent(pct: number | undefined | null): string {
  if (pct == null) return '';
  const abs = Math.abs(pct).toFixed(2);
  return pct >= 0 ? `+${abs}%` : `-${abs}%`;
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('ko-KR', {
    month: 'numeric',
    day:   'numeric',
    hour:  'numeric',
    minute:'2-digit',
    hour12: true,
  });
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('ko-KR', {
    year:  'numeric',
    month: 'long',
    day:   'numeric',
  });
}

export function fearGreedLabel(score: number): string {
  if (score <= 25) return '극공포';
  if (score <= 45) return '공포';
  if (score <= 55) return '중립';
  if (score <= 75) return '탐욕';
  return '극탐욕';
}

export function fearGreedColor(score: number): string {
  if (score <= 25) return '#E05C5C';
  if (score <= 45) return '#FF8E72';
  if (score <= 55) return '#9B948C';
  if (score <= 75) return '#7BBFAD';
  return '#4CAF82';
}

export function formatKRW(value: number): string {
  if (value >= 1_0000_0000) return `${(value / 1_0000_0000).toFixed(1)}조`;
  if (value >= 1_0000)     return `${(value / 1_0000).toFixed(0)}만`;
  return value.toLocaleString('ko-KR');
}
