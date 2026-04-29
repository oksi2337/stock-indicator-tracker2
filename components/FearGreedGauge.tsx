import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { type FearGreedData } from '@/lib/api';
import { fearGreedLabel, fearGreedColor } from '@/lib/format';

interface Props {
  data?: FearGreedData | null;
  loading?: boolean;
  compact?: boolean;
}

export function FearGreedGauge({ data, loading, compact }: Props) {
  const [showDesc, setShowDesc] = useState(false);

  const score    = data?.score ?? 0;
  const prevScore = data?.previousClose ?? 0;
  const diff     = score - prevScore;
  const diffSign = diff >= 0 ? '+' : '';
  const color    = fearGreedColor(score);
  const label    = fearGreedLabel(score);

  return (
    <View style={[styles.card, Shadow.card]}>
      <View style={styles.header}>
        <View style={styles.nameWrap}>
          <Text style={styles.name}>공포탐욕지수</Text>
          <Text style={styles.nameEn}>CNN Fear & Greed</Text>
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
          <Text style={styles.desc}>
            CNN이 7개 지표(모멘텀, 강도, 폭, 옵션, 정크본드, 안전자산, 변동성)로 산출.
            0=극공포, 100=극탐욕. 투자 심리를 한눈에 파악할 수 있습니다.
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.skeleton} />
      ) : data ? (
        <>
          {/* 게이지 바 */}
          <View style={styles.gaugeWrap}>
            <View style={styles.gaugeTrack}>
              <View style={[styles.gaugeFill, { width: `${score}%` as any, backgroundColor: color }]} />
              <View style={[styles.gaugeThumb, { left: `${Math.min(Math.max(score, 2), 98)}%` as any, borderColor: color }]} />
            </View>
            <View style={styles.scaleRow}>
              {['극공포', '공포', '중립', '탐욕', '극탐욕'].map((l, i) => (
                <Text key={l} style={[styles.scaleLabel, i === 0 && { color: '#E05C5C' }, i === 4 && { color: '#4CAF82' }]}>{l}</Text>
              ))}
            </View>
          </View>

          {/* 점수 + 레이블 */}
          <View style={styles.scoreRow}>
            <Text style={[styles.score, { color }]}>{score}</Text>
            <View style={styles.scoreRight}>
              <Text style={[styles.ratingLabel, { color }]}>{label}</Text>
              <Text style={styles.prevText}>
                전일 {prevScore}  ({diffSign}{diff.toFixed(1)})
              </Text>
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
  gaugeWrap: { marginVertical: Spacing.md },
  gaugeTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.surfaceAlt,
    overflow: 'visible',
    position: 'relative',
  },
  gaugeFill: {
    height: 10,
    borderRadius: 5,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  gaugeThumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2.5,
    backgroundColor: Colors.surface,
    position: 'absolute',
    top: -3,
    marginLeft: -8,
  },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  scaleLabel: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  score: {
    fontFamily: Font.extraBold,
    fontSize: FontSize.hero,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
  scoreRight: { flex: 1 },
  ratingLabel: {
    fontFamily: Font.bold,
    fontSize: FontSize.xl,
  },
  prevText: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  skeleton: {
    height: 80,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
    marginTop: Spacing.sm,
  },
  noData: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
