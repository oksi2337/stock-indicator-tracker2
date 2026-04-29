import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { type Indicator } from '@/constants/indicators';
import { type QuoteData } from '@/lib/api';
import { formatValue, formatChange, formatChangePercent } from '@/lib/format';

interface Props {
  indicator: Indicator;
  data?: QuoteData;
  loading?: boolean;
}

export function IndicatorCard({ indicator, data, loading }: Props) {
  const [showDesc, setShowDesc] = useState(false);

  const change = data?.change ?? 0;
  const pct    = data?.changePercent ?? 0;
  const isPos  = change > 0;
  const isNeg  = change < 0;

  const valueColor  = isPos ? Colors.positive : isNeg ? Colors.negative : Colors.text;
  const changeBg    = isPos ? Colors.positiveBg : isNeg ? Colors.negativeBg : 'transparent';
  const arrow       = isPos ? '▲' : isNeg ? '▼' : '';

  return (
    <View style={[styles.card, Shadow.card]}>
      <View style={styles.header}>
        <View style={styles.nameWrap}>
          <Text style={styles.name} numberOfLines={1}>{indicator.name}</Text>
          <Text style={styles.nameEn}>{indicator.nameEn}</Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowDesc(v => !v)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={showDesc ? 'information-circle' : 'information-circle-outline'}
            size={18}
            color={showDesc ? Colors.accent : Colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      {showDesc && (
        <View style={styles.descBox}>
          <Text style={styles.desc}>{indicator.description}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.skeleton} />
      ) : data ? (
        <View style={styles.dataRow}>
          <Text style={[styles.value, { color: valueColor }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatValue(data.value, indicator.unit, indicator.decimals)}
          </Text>
          <View style={[styles.changePill, { backgroundColor: changeBg }]}>
            <Text style={[styles.changeText, { color: valueColor }]}>
              {arrow}{arrow ? ' ' : ''}{formatChange(change, indicator.decimals)}{'  '}
              {formatChangePercent(pct)}
            </Text>
          </View>
        </View>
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
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  nameWrap: { flex: 1, marginRight: Spacing.sm },
  name: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  nameEn: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 1,
  },
  descBox: {
    backgroundColor: Colors.accentSoft,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  desc: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  value: {
    fontFamily: Font.bold,
    fontSize: FontSize.xxl,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
    flex: 1,
  },
  changePill: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  changeText: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.sm,
    fontVariant: ['tabular-nums'],
  },
  skeleton: {
    height: 40,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
  },
  noData: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
