import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { useSnapshots, useDeleteSnapshot } from '@/hooks/useSnapshots';
import { SnapshotTimelineCard } from '@/components/SnapshotTimelineCard';

type Tab = 'global' | 'korea';

const TAB_LABELS: Record<Tab, string> = {
  global: '글로벌',
  korea:  '한국',
};

export default function HistoryScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('global');

  const { data: snaps, isLoading } = useSnapshots(activeTab);
  const deleteSnap = useDeleteSnapshot();

  function handleDelete(id: string) {
    Alert.alert(
      '기록 삭제',
      '이 스냅샷을 삭제할까요?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => deleteSnap.mutate(id),
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      {/* 탭 선택기 */}
      <View style={styles.tabBar}>
        {(Object.keys(TAB_LABELS) as Tab[]).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {TAB_LABELS[tab]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          /* 스켈레톤 */
          Array.from({ length: 3 }).map((_, i) => (
            <View key={i} style={[styles.skeletonCard, Shadow.card]} />
          ))
        ) : (snaps?.length ?? 0) > 0 ? (
          snaps!.map((snap, idx) => (
            <SnapshotTimelineCard
              key={snap.id}
              snapshot={snap}
              prevSnapshot={snaps![idx + 1]}
              tab={activeTab}
              onPress={s => router.push({ pathname: '/snapshot-detail', params: { id: s.id } })}
              onDelete={handleDelete}
            />
          ))
        ) : (
          <View style={[styles.emptyCard, Shadow.card]}>
            <Ionicons name="camera-outline" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>아직 기록이 없어요</Text>
            <Text style={styles.emptyDesc}>
              {activeTab === 'global' ? '글로벌' : '한국'} 탭에서{'\n'}
              "지금 저장" 버튼을 눌러 첫 기록을 남겨보세요.
            </Text>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  tabBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  tabBtnActive: {
    borderBottomColor: Colors.accent,
  },
  tabText: {
    fontFamily: Font.medium,
    fontSize: FontSize.md,
    color: Colors.textMuted,
  },
  tabTextActive: {
    fontFamily: Font.semiBold,
    color: Colors.accent,
  },

  content: {
    padding: Spacing.lg,
  },

  skeletonCard: {
    height: 160,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
  },

  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  emptyTitle: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
  },
  emptyDesc: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
