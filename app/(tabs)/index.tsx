import { ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { useGlobalMarket } from '@/hooks/useGlobalMarket';
import { useSnapshots } from '@/hooks/useSnapshots';
import { FearGreedGauge } from '@/components/FearGreedGauge';
import { SnapshotTimelineCard } from '@/components/SnapshotTimelineCard';
import { formatValue, formatChangePercent } from '@/lib/format';

const PREVIEW = [
  { id: 'gspc',   name: 'S&P 500', unit: 'pt', decimals: 2 },
  { id: 'vix',    name: 'VIX',      unit: '',   decimals: 2 },
  { id: 'usdkrw', name: '원/달러', unit: '원',  decimals: 0 },
  { id: 'gold',   name: '금',       unit: '$',  decimals: 1 },
];

export default function HomeScreen() {
  const { data, isLoading } = useGlobalMarket();
  const { data: globalSnaps } = useSnapshots('global');

  const today = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 날짜 */}
        <Text style={styles.date}>{today}</Text>

        {/* 시장 요약 — 2×2 그리드 */}
        <View style={styles.gridWrap}>
          {PREVIEW.map(ind => {
            const q   = data?.quotes[ind.id];
            const pct = q?.changePercent ?? 0;
            const isPos = pct > 0;
            const isNeg = pct < 0;
            const changeColor = isPos ? Colors.positive : isNeg ? Colors.negative : Colors.neutral;
            const arrow = isPos ? '▲ ' : isNeg ? '▼ ' : '';

            return (
              <View key={ind.id} style={[styles.miniCard, Shadow.card]}>
                <Text style={styles.miniName}>{ind.name}</Text>
                {isLoading ? (
                  <View style={styles.miniSkeleton} />
                ) : q ? (
                  <>
                    <Text style={[styles.miniValue, { color: isPos ? Colors.positive : isNeg ? Colors.negative : Colors.text }]}
                      numberOfLines={1} adjustsFontSizeToFit>
                      {formatValue(q.value, ind.unit, ind.decimals)}
                    </Text>
                    <Text style={[styles.miniChange, { color: changeColor }]}>
                      {arrow}{formatChangePercent(pct)}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.miniNoData}>—</Text>
                )}
              </View>
            );
          })}
        </View>

        {/* 공포탐욕 게이지 */}
        <FearGreedGauge data={data?.fearGreed} loading={isLoading} />

        {/* 나의 기록 미리보기 */}
        <View style={styles.sectionHeader}>
          <Ionicons name="time-outline" size={16} color={Colors.accent} />
          <Text style={styles.sectionTitle}>나의 기록</Text>
          {(globalSnaps?.length ?? 0) > 0 && (
            <TouchableOpacity onPress={() => router.push('/(tabs)/history')} style={styles.moreBtn}>
              <Text style={styles.moreText}>전체 보기</Text>
              <Ionicons name="chevron-forward" size={13} color={Colors.accent} />
            </TouchableOpacity>
          )}
        </View>

        {(globalSnaps?.length ?? 0) > 0 ? (
          globalSnaps!.slice(0, 2).map((snap, idx) => (
            <SnapshotTimelineCard
              key={snap.id}
              snapshot={snap}
              prevSnapshot={globalSnaps![idx + 1]}
              tab="global"
              onPress={s => router.push({ pathname: '/snapshot-detail', params: { id: s.id } })}
              onDelete={() => {}}
            />
          ))
        ) : (
          <View style={[styles.emptyCard, Shadow.card]}>
            <Ionicons name="camera-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>아직 저장된 기록이 없어요</Text>
            <Text style={styles.emptyDesc}>
              글로벌·한국 탭에서 "지금 저장" 버튼을 눌러{'\n'}첫 번째 기록을 남겨보세요.
            </Text>
          </View>
        )}

        {/* 바로가기 버튼 */}
        <View style={styles.ctaRow}>
          <TouchableOpacity style={[styles.ctaBtn, Shadow.card]} onPress={() => router.push('/(tabs)/global')} activeOpacity={0.85}>
            <Ionicons name="globe-outline" size={20} color={Colors.accent} />
            <Text style={styles.ctaBtnText}>글로벌 지표</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.ctaBtn, Shadow.card]} onPress={() => router.push('/(tabs)/korea')} activeOpacity={0.85}>
            <Ionicons name="bar-chart-outline" size={20} color={Colors.accent} />
            <Text style={styles.ctaBtnText}>한국 시장</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  date: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.lg,
  },

  // 2×2 그리드
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  miniCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
  },
  miniName: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },
  miniValue: {
    fontFamily: Font.extraBold,
    fontSize: FontSize.xxxl,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  miniChange: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.sm,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  miniSkeleton: {
    height: 44,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
    marginTop: Spacing.xs,
  },
  miniNoData: {
    fontFamily: Font.regular,
    fontSize: FontSize.xxl,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },

  // 섹션 헤더
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    marginTop: Spacing.xl,
  },
  sectionTitle: {
    fontFamily: Font.gmarketMedium,
    fontSize: FontSize.md,
    color: Colors.text,
    flex: 1,
  },
  moreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  moreText: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.accent,
  },

  // 빈 상태
  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  emptyDesc: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },

  // CTA 버튼
  ctaRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  ctaBtn: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  ctaBtnText: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.sm,
    color: Colors.text,
  },
});
