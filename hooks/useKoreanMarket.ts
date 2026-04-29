import { useQuery } from '@tanstack/react-query';
import { fetchKoreaMarket } from '@/lib/api';

const STALE = 15 * 60 * 1000;

export function useKoreanMarket() {
  return useQuery({
    queryKey: ['koreaMarket'],
    queryFn: fetchKoreaMarket,
    staleTime: STALE,
    refetchInterval: STALE,
    retry: 2,
  });
}
