import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { useSaveSnapshot } from '@/hooks/useSnapshots';
import { isSupabaseConfigured } from '@/lib/supabase';
import { router } from 'expo-router';

interface Props {
  getSnapshotData: () => Record<string, unknown>;
}

export function SnapshotFab({ getSnapshotData }: Props) {
  const [visible, setVisible]   = useState(false);
  const [label, setLabel]       = useState('');
  const save = useSaveSnapshot();

  function handlePress() {
    if (!isSupabaseConfigured) {
      Alert.alert('로그인 필요', '스냅샷을 저장하려면 로그인이 필요합니다.', [
        { text: '취소', style: 'cancel' },
        { text: '로그인', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }
    setLabel('');
    setVisible(true);
  }

  async function handleSave() {
    const data = getSnapshotData();
    await save.mutateAsync({ label: label.trim() || '기록', data });
    setVisible(false);
    Alert.alert('저장 완료', '스냅샷이 기록 탭에 저장되었습니다.');
  }

  return (
    <>
      <TouchableOpacity style={[styles.fab, Shadow.strong]} onPress={handlePress} activeOpacity={0.85}>
        <Ionicons name="camera" size={20} color={Colors.text} />
        <Text style={styles.fabText}>지금 저장</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <TouchableOpacity activeOpacity={1} style={[styles.sheet, Shadow.strong]}>
            <Text style={styles.sheetTitle}>이 순간을 기록할게요</Text>
            <Text style={styles.sheetSub}>메모를 남기면 나중에 찾기 쉬워요</Text>
            <TextInput
              style={styles.input}
              placeholder="예: 개장 직후, FOMC 발표 전날..."
              placeholderTextColor={Colors.textMuted}
              value={label}
              onChangeText={setLabel}
              maxLength={30}
              returnKeyType="done"
              onSubmitEditing={handleSave}
            />
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setVisible(false)}>
                <Text style={styles.cancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={save.isPending}>
                {save.isPending
                  ? <ActivityIndicator color={Colors.text} size="small" />
                  : <Text style={styles.saveText}>저장</Text>
                }
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 20,
    backgroundColor: Colors.accent,
    borderRadius: Radius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  fabText: {
    fontFamily: Font.bold,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(28,25,21,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  sheetTitle: {
    fontFamily: Font.bold,
    fontSize: FontSize.lg,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  sheetSub: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.lg,
  },
  input: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontFamily: Font.regular,
    fontSize: FontSize.md,
    color: Colors.text,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: Font.semiBold,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  saveBtn: {
    flex: 2,
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  saveText: {
    fontFamily: Font.bold,
    fontSize: FontSize.md,
    color: Colors.text,
  },
});
