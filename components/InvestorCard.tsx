import { View, Text, StyleSheet } from 'react-native';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { type InvestorData } from '@/lib/api';

interface Props {
  name: string;
  description: string;
  data?: InvestorData | null;
  loading?: boolean;
}

export function InvestorCard({ name, description, data, loading }: Props) {
  const formatted = data
    ? (data.value / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 0 }) + '억'
    : null;

  return (
    <View style={[styles.card, Shadow.card]}>
      <View style={styles.header}>
        <Text style={styles.name}>{name}</Text>
        <View style={styles.t1Badge}>
          <Text style={styles.t1Text}>전일 기준</Text>
        </View>
      </View>
      <Text style={styles.desc}>{description}</Text>

      {loading ? (
        <View style={styles.skeleton} />
      ) : data ? (
        <Text style={styles.value}>{formatted}</Text>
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
    marginBottom: Spacing.xs,
  },
  name: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  t1Badge: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  t1Text: {
    fontFamily: Font.medium,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  desc: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  value: {
    fontFamily: Font.bold,
    fontSize: FontSize.xxl,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  skeleton: {
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
  },
  noData: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
