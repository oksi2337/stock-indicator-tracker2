import { View, Text, StyleSheet } from 'react-native';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { type AdvanceDecline } from '@/lib/api';

interface Props {
  name: string;
  data?: AdvanceDecline | null;
  loading?: boolean;
}

export function AdvanceDeclineCard({ name, data, loading }: Props) {
  const total = (data?.advance ?? 0) + (data?.decline ?? 0) + (data?.unchanged ?? 0);
  const advPct = total > 0 ? (data!.advance / total) * 100 : 0;
  const decPct = total > 0 ? (data!.decline / total) * 100 : 0;

  return (
    <View style={[styles.card, Shadow.card]}>
      <View style={styles.header}>
        <Text style={styles.name}>{name}</Text>
        {data && (
          <Text style={styles.total}>총 {total.toLocaleString()}종목</Text>
        )}
      </View>

      {loading ? (
        <View style={styles.skeleton} />
      ) : data ? (
        <>
          {/* 스택 바 */}
          <View style={styles.barWrap}>
            <View style={[styles.barSegment, { flex: advPct, backgroundColor: Colors.positive }]} />
            <View style={[styles.barSegment, { flex: 100 - advPct - decPct, backgroundColor: Colors.surfaceAlt }]} />
            <View style={[styles.barSegment, { flex: decPct, backgroundColor: Colors.negative }]} />
          </View>

          {/* 수치 행 */}
          <View style={styles.statRow}>
            <View style={styles.statItem}>
              <View style={[styles.dot, { backgroundColor: Colors.positive }]} />
              <Text style={styles.statLabel}>상승</Text>
              <Text style={[styles.statValue, { color: Colors.positive }]}>{data.advance.toLocaleString()}</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.dot, { backgroundColor: Colors.surfaceAlt }]} />
              <Text style={styles.statLabel}>보합</Text>
              <Text style={[styles.statValue, { color: Colors.neutral }]}>{data.unchanged.toLocaleString()}</Text>
            </View>
            <View style={styles.statItem}>
              <View style={[styles.dot, { backgroundColor: Colors.negative }]} />
              <Text style={styles.statLabel}>하락</Text>
              <Text style={[styles.statValue, { color: Colors.negative }]}>{data.decline.toLocaleString()}</Text>
            </View>
          </View>
        </>
      ) : (
        <Text style={styles.noData}>데이터 없음</Text>
      )}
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
    marginBottom: Spacing.md,
  },
  name: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  total: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  barWrap: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    gap: 2,
  },
  barSegment: {
    borderRadius: 4,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statLabel: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  statValue: {
    fontFamily: Font.bold,
    fontSize: FontSize.lg,
    fontVariant: ['tabular-nums'],
  },
  skeleton: {
    height: 60,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
  },
  noData: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
