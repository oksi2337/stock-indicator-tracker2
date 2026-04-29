import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { useSnapshots, useDeleteSnapshot, type Snapshot } from '@/hooks/useSnapshots';
import { ALL_INDICATORS, GROUP_LABELS, type IndicatorGroup } from '@/constants/indicators';
import { formatValue, formatTimestamp } from '@/lib/format';

function useSnapshot(id: string): Snapshot | undefined {
  const { data: global } = useSnapshots('global');
  const { data: korea }  = useSnapshots('korea');
  return [...(global ?? []), ...(korea ?? [])].find(s => s.id === id);
}

export default function SnapshotDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const snap = useSnapshot(id ?? '');
  const deleteSnap = useDeleteSnapshot();

  if (!snap) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>스냅샷을 찾을 수 없어요.</Text>
      </View>
    );
  }

  const data = snap.data as any;
  const tab  = data?.tab as 'global' | 'korea';
  const allQuotes = { ...(data?.quotes ?? {}), ...(data?.fredData ?? {}) };

  const tabIndicators = ALL_INDICATORS.filter(i => i.tab === tab);

  // group by group field
  const groups = tabIndicators.reduce<Record<string, typeof tabIndicators>>((acc, ind) => {
    if (!acc[ind.group]) acc[ind.group] = [];
    acc[ind.group].push(ind);
    return acc;
  }, {});

  function handleDelete() {
    Alert.alert('기록 삭제', '이 스냅샷을 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          await deleteSnap.mutateAsync(snap.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTime}>{formatTimestamp(snap.created_at)}</Text>
          {snap.label && <Text style={styles.headerLabel}>"{snap.label}"</Text>}
        </View>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="trash-outline" size={20} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* 탭 배지 */}
        <View style={styles.tabBadge}>
          <Text style={styles.tabBadgeText}>{tab === 'global' ? '🌐 글로벌' : '🇰🇷 한국'}</Text>
        </View>

        {/* 그룹별 지표 */}
        {Object.entries(groups).map(([group, indicators]) => {
          const hasData = indicators.some(i => allQuotes[i.id] || data?.advanceDecline?.[i.id] || data?.investorData?.[i.id]);
          if (!hasData) return null;

          return (
            <View key={group} style={[styles.groupCard, Shadow.card]}>
              <Text style={styles.groupTitle}>
                {GROUP_LABELS[group as IndicatorGroup] ?? group}
              </Text>

              {indicators.map((ind, idx) => {
                const q = allQuotes[ind.id];
                if (!q) return null;

                const pct = q.changePercent ?? 0;
                const isPos = pct > 0;
                const isNeg = pct < 0;
                const changeColor = isPos ? Colors.positive : isNeg ? Colors.negative : Colors.neutral;
                const arrow = isPos ? '▲' : isNeg ? '▼' : '';

                return (
                  <View key={ind.id} style={[styles.row, idx > 0 && styles.rowBorder]}>
                    <View style={styles.rowLeft}>
                      <Text style={styles.rowName}>{ind.name}</Text>
                      {ind.unit ? <Text style={styles.rowUnit}>{ind.unit}</Text> : null}
                    </View>
                    <View style={styles.rowRight}>
                      <Text style={[styles.rowValue, { color: isPos ? Colors.positive : isNeg ? Colors.negative : Colors.text }]}>
                        {formatValue(q.value, ind.unit, ind.decimals)}
                      </Text>
                      <Text style={[styles.rowChange, { color: changeColor }]}>
                        {arrow} {Math.abs(pct).toFixed(2)}%
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}

        {/* 공포탐욕 */}
        {data?.fearGreed && (
          <View style={[styles.groupCard, Shadow.card]}>
            <Text style={styles.groupTitle}>공포탐욕지수</Text>
            <View style={styles.row}>
              <Text style={styles.rowName}>CNN Fear & Greed</Text>
              <View style={styles.rowRight}>
                <Text style={styles.rowValue}>{data.fearGreed.score}</Text>
                <Text style={styles.rowChange}>{data.fearGreed.rating}</Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFound: { fontFamily: Font.regular, fontSize: FontSize.md, color: Colors.textMuted },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.md,
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1 },
  headerTime: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  headerLabel: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.md,
    color: Colors.text,
    marginTop: 2,
  },
  deleteBtn: { padding: 4 },

  content: { padding: Spacing.lg },

  tabBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.accentSoft,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  tabBadgeText: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.sm,
    color: Colors.accentDark,
  },

  groupCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  groupTitle: {
    fontFamily: Font.gmarketMedium,
    fontSize: FontSize.sm,
    color: Colors.accent,
    marginBottom: Spacing.md,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flex: 1,
  },
  rowName: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    flexShrink: 1,
  },
  rowUnit: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  rowRight: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  rowValue: {
    fontFamily: Font.bold,
    fontSize: FontSize.md,
    fontVariant: ['tabular-nums'],
  },
  rowChange: {
    fontFamily: Font.medium,
    fontSize: FontSize.xs,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
});
