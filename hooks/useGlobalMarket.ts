import { useQuery } from '@tanstack/react-query';
import { fetchGlobalMarket } from '@/lib/api';

const STALE = 15 * 60 * 1000; // 15분

export function useGlobalMarket() {
  return useQuery({
    queryKey: ['globalMarket'],
    queryFn: fetchGlobalMarket,
    staleTime: STALE,
    refetchInterval: STALE,
    retry: 2,
  });
}
