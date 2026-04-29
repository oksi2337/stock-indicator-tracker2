import { View, Text, StyleSheet } from 'react-native';
import { Colors, Font, FontSize, Spacing, Radius } from '@/constants/theme';

interface Props {
  label: string;
  sub?: string;
}

export function SectionHeader({ label, sub }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.bar} />
      <View style={styles.textWrap}>
        <Text style={styles.label}>{label}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accentSoft,
    borderRadius: Radius.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  bar: {
    width: 3,
    height: 16,
    borderRadius: 2,
    backgroundColor: Colors.accent,
  },
  textWrap: { flex: 1 },
  label: {
    fontFamily: Font.gmarketMedium,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  sub: {
    fontFamily: Font.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 1,
  },
});
