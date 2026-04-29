import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { type Snapshot } from '@/hooks/useSnapshots';
import { ALL_INDICATORS, SNAPSHOT_PREVIEW_GLOBAL, SNAPSHOT_PREVIEW_KOREA } from '@/constants/indicators';
import { formatTimestamp, formatValue, formatChangePercent } from '@/lib/format';

interface Props {
  snapshot: Snapshot;
  prevSnapshot?: Snapshot;
  tab: 'global' | 'korea';
  onPress: (s: Snapshot) => void;
  onDelete: (id: string) => void;
}

export function SnapshotTimelineCard({ snapshot, prevSnapshot, tab, onPress, onDelete }: Props) {
  const data = snapshot.data as any;
  const prevData = prevSnapshot?.data as any;

  const previewIds = tab === 'global' ? SNAPSHOT_PREVIEW_GLOBAL : SNAPSHOT_PREVIEW_KOREA;
  const allQuotes = { ...(data?.quotes ?? {}), ...(data?.fredData ?? {}) };
  const prevQuotes = prevData ? { ...(prevData?.quotes ?? {}), ...(prevData?.fredData ?? {}) } : null;

  return (
    <View style={[styles.card, Shadow.card]}>
      {/* 헤더 */}
      <View style={styles.header}>
        <View style={styles.timeWrap}>
          <Ionicons name="time-outline" size={13} color={Colors.textMuted} />
          <Text style={styles.time}>{formatTimestamp(snapshot.created_at)}</Text>
        </View>
        <TouchableOpacity onPress={() => onDelete(snapshot.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      {snapshot.label && (
        <Text style={styles.label}>"{snapshot.label}"</Text>
      )}

      {/* 지표 diff 미리보기 */}
      <View style={styles.previewWrap}>
        {previewIds.map(id => {
          const ind   = ALL_INDICATORS.find(i => i.id === id);
          const q     = allQuotes[id];
          const prevQ = prevQuotes?.[id];
          if (!ind || !q) return null;

          const diff    = prevQ ? q.value - prevQ.value : null;
          const diffPct = prevQ ? ((q.value - prevQ.value) / Math.abs(prevQ.value)) * 100 : null;
          const isPos   = diff !== null && diff > 0;
          const isNeg   = diff !== null && diff < 0;
          const diffColor = isPos ? Colors.positive : isNeg ? Colors.negative : Colors.neutral;
          const arrow   = isPos ? '↑' : isNeg ? '↓' : '';

          return (
            <View key={id} style={styles.previewRow}>
              <Text style={styles.previewName}>{ind.name}</Text>
              <View style={styles.previewRight}>
                <Text style={styles.previewValue}>
                  {formatValue(q.value, ind.unit, ind.decimals)}
                </Text>
                {diffPct !== null && (
                  <Text style={[styles.previewDiff, { color: diffColor }]}>
                    {arrow} {formatChangePercent(diffPct)} vs 이전
                  </Text>
                )}
                {diffPct === null && (
                  <Text style={styles.previewFirst}>첫 기록</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>

      {/* 상세 보기 */}
      <TouchableOpacity style={styles.detailBtn} onPress={() => onPress(snapshot)}>
        <Text style={styles.detailText}>상세 보기</Text>
        <Ionicons name="chevron-forward" size={14} color={Colors.accent} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  time: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  label: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.md,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  previewWrap: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewName: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  previewRight: { alignItems: 'flex-end' },
  previewValue: {
    fontFamily: Font.bold,
    fontSize: FontSize.md,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  previewDiff: {
    fontFamily: Font.medium,
    fontSize: FontSize.xs,
    fontVariant: ['tabular-nums'],
  },
  previewFirst: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  detailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 2,
  },
  detailText: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.sm,
    color: Colors.accent,
  },
});
