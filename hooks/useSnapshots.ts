import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export interface Snapshot {
  id: string;
  user_id: string;
  created_at: string;
  label: string | null;
  data: Record<string, unknown>;
}

async function getSnapshots(tab: 'global' | 'korea'): Promise<Snapshot[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await (supabase as any)
    .from('snapshots')
    .select('*')
    .eq('data->>tab', tab)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

async function saveSnapshot(payload: { label: string; data: Record<string, unknown> }): Promise<void> {
  const { data: { user } } = await (supabase as any).auth.getUser();
  if (!user) throw new Error('로그인이 필요합니다');
  const { error } = await (supabase as any)
    .from('snapshots')
    .insert({ user_id: user.id, label: payload.label, data: payload.data });
  if (error) throw error;
}

async function deleteSnapshot(id: string): Promise<void> {
  const { error } = await (supabase as any)
    .from('snapshots')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

export function useSnapshots(tab: 'global' | 'korea') {
  return useQuery({
    queryKey: ['snapshots', tab],
    queryFn: () => getSnapshots(tab),
    enabled: isSupabaseConfigured,
    staleTime: 30_000,
  });
}

export function useSaveSnapshot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: saveSnapshot,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['snapshots'] });
    },
  });
}

export function useDeleteSnapshot() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteSnapshot,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['snapshots'] });
    },
  });
}
