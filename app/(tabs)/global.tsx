import { useRef } from 'react';
import { ScrollView, View, Text, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius } from '@/constants/theme';
import { GLOBAL_INDICATORS } from '@/constants/indicators';
import { useGlobalMarket } from '@/hooks/useGlobalMarket';
import { SectionHeader } from '@/components/SectionHeader';
import { IndicatorCard } from '@/components/IndicatorCard';
import { IndicatorCardCompact } from '@/components/IndicatorCardCompact';
import { FearGreedGauge } from '@/components/FearGreedGauge';
import { SnapshotFab } from '@/components/SnapshotFab';

const ind = (id: string) => GLOBAL_INDICATORS.find(i => i.id === id)!;

const STOCKS_COMPACT = ['dji', 'gspc', 'ixic', 'rut'];
const STOCKS_FULL    = ['sox'];
const VOLATILITY     = ['vix'];
const BONDS          = ['us2y', 'us10y', 'tips10y', 'hy_spread'];
const CURRENCY       = ['dxy', 'usdkrw', 'wti', 'gold'];

export default function GlobalScreen() {
  const { data, isLoading, isFetching, refetch, dataUpdatedAt } = useGlobalMarket();
  const scrollRef = useRef<ScrollView>(null);

  const allQuotes = { ...(data?.quotes ?? {}), ...(data?.fredData ?? {}) };

  const updatedTime = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    : null;

  function getSnapshotData() {
    return { tab: 'global', quotes: data?.quotes, fredData: data?.fredData, fearGreed: data?.fearGreed, fetchedAt: data?.fetchedAt };
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={refetch}
            tintColor={Colors.accent}
            colors={[Colors.accent]}
          />
        }
      >
        {/* 업데이트 시간 */}
        <View style={styles.updateRow}>
          {updatedTime ? (
            <Text style={styles.updateText}>
              <Ionicons name="time-outline" size={11} color={Colors.textMuted} /> {updatedTime} 기준
            </Text>
          ) : (
            <Text style={styles.updateText}>데이터 로딩 중...</Text>
          )}
          <TouchableOpacity onPress={() => refetch()} style={styles.refreshBtn}>
            <Ionicons name="refresh-outline" size={15} color={Colors.accent} />
          </TouchableOpacity>
        </View>

        {/* 주요 주가지수 */}
        <SectionHeader label="주요 주가지수" />

        <View style={styles.compactGrid}>
          {STOCKS_COMPACT.map(id => (
            <IndicatorCardCompact
              key={id}
              indicator={ind(id)}
              data={allQuotes[id]}
              loading={isLoading}
            />
          ))}
        </View>

        {STOCKS_FULL.map(id => (
          <IndicatorCard
            key={id}
            indicator={ind(id)}
            data={allQuotes[id]}
            loading={isLoading}
          />
        ))}

        {/* 변동성 · 심리 */}
        <SectionHeader label="변동성 · 심리" />

        {VOLATILITY.map(id => (
          <IndicatorCard
            key={id}
            indicator={ind(id)}
            data={allQuotes[id]}
            loading={isLoading}
          />
        ))}

        <FearGreedGauge data={data?.fearGreed} loading={isLoading} />

        {/* 채권 금리 */}
        <SectionHeader label="채권 금리" />

        {BONDS.map(id => (
          <IndicatorCard
            key={id}
            indicator={ind(id)}
            data={allQuotes[id]}
            loading={isLoading}
          />
        ))}

        {/* 통화 · 원자재 */}
        <SectionHeader label="통화 · 원자재" />

        <View style={styles.compactGrid}>
          {CURRENCY.map(id => (
            <IndicatorCardCompact
              key={id}
              indicator={ind(id)}
              data={allQuotes[id]}
              loading={isLoading}
            />
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <SnapshotFab getSnapshotData={getSnapshotData} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },

  updateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  updateText: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  refreshBtn: {
    padding: 4,
  },

  compactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
});
