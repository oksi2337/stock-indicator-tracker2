import { ScrollView, View, Text, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing } from '@/constants/theme';
import { KOREA_INDICATORS } from '@/constants/indicators';
import { useKoreanMarket } from '@/hooks/useKoreanMarket';
import { SectionHeader } from '@/components/SectionHeader';
import { IndicatorCardCompact } from '@/components/IndicatorCardCompact';
import { AdvanceDeclineCard } from '@/components/AdvanceDeclineCard';
import { InvestorCard } from '@/components/InvestorCard';
import { SnapshotFab } from '@/components/SnapshotFab';

const ind = (id: string) => KOREA_INDICATORS.find(i => i.id === id)!;

export default function KoreaScreen() {
  const { data, isLoading, isFetching, refetch, dataUpdatedAt } = useKoreanMarket();

  const updatedTime = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    : null;

  function getSnapshotData() {
    return {
      tab: 'korea',
      quotes: data?.quotes,
      advanceDecline: data?.advanceDecline,
      investorData: data?.investorData,
      fetchedAt: data?.fetchedAt,
    };
  }

  return (
    <View style={styles.container}>
      <ScrollView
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

        {/* 주요 지수 */}
        <SectionHeader label="주요 지수" />

        <View style={styles.compactGrid}>
          {(['kospi', 'kosdaq'] as const).map(id => (
            <IndicatorCardCompact
              key={id}
              indicator={ind(id)}
              data={data?.quotes[id]}
              loading={isLoading}
            />
          ))}
        </View>

        {/* 시장 등락 */}
        <SectionHeader label="시장 등락" />

        <AdvanceDeclineCard
          name="코스피 등락"
          data={data?.advanceDecline?.kospi_adv}
          loading={isLoading}
        />
        <AdvanceDeclineCard
          name="코스닥 등락"
          data={data?.advanceDecline?.kosdaq_adv}
          loading={isLoading}
        />

        {/* 투자자 동향 */}
        <SectionHeader label="투자자 동향 (전일 기준)" />

        <InvestorCard
          name="고객 예탁금"
          description={ind('deposit').description}
          data={data?.investorData?.deposit}
          loading={isLoading}
        />
        <InvestorCard
          name="미수금"
          description={ind('margin').description}
          data={data?.investorData?.margin}
          loading={isLoading}
        />
        <InvestorCard
          name="신용잔고"
          description={ind('credit').description}
          data={data?.investorData?.credit}
          loading={isLoading}
        />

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
    gap: 12,
    marginBottom: 12,
  },
});
