import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { type Indicator } from '@/constants/indicators';
import { type QuoteData } from '@/lib/api';
import { formatValue, formatChangePercent } from '@/lib/format';

interface Props {
  indicator: Indicator;
  data?: QuoteData;
  loading?: boolean;
}

export function IndicatorCardCompact({ indicator, data, loading }: Props) {
  const [showDesc, setShowDesc] = useState(false);

  const change = data?.change ?? 0;
  const pct    = data?.changePercent ?? 0;
  const isPos  = change > 0;
  const isNeg  = change < 0;

  const valueColor = isPos ? Colors.positive : isNeg ? Colors.negative : Colors.text;
  const arrow      = isPos ? '▲ ' : isNeg ? '▼ ' : '';

  return (
    <View style={[styles.card, Shadow.card]}>
      <View style={styles.header}>
        <Text style={styles.name} numberOfLines={1}>{indicator.name}</Text>
        <TouchableOpacity
          onPress={() => setShowDesc(v => !v)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={showDesc ? 'information-circle' : 'information-circle-outline'}
            size={15}
            color={showDesc ? Colors.accent : Colors.textMuted}
          />
        </TouchableOpacity>
      </View>

      {showDesc && (
        <View style={styles.descBox}>
          <Text style={styles.desc} numberOfLines={3}>{indicator.description}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.skeleton} />
      ) : data ? (
        <>
          <Text style={[styles.value, { color: valueColor }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatValue(data.value, indicator.unit, indicator.decimals)}
          </Text>
          <Text style={[styles.change, { color: valueColor }]}>
            {arrow}{formatChangePercent(pct)}
          </Text>
        </>
      ) : (
        <Text style={styles.noData}>—</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  name: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    flex: 1,
    marginRight: 4,
  },
  descBox: {
    backgroundColor: Colors.accentSoft,
    borderRadius: Radius.sm,
    padding: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  desc: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  value: {
    fontFamily: Font.bold,
    fontSize: FontSize.xl,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
    marginTop: Spacing.xs,
  },
  change: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.sm,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  skeleton: {
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
    marginTop: Spacing.xs,
  },
  noData: {
    fontFamily: Font.regular,
    fontSize: FontSize.xl,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
});
