import { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, Font, FontSize, Spacing, Radius, Shadow } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

export default function LoginScreen() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading]   = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('입력 오류', '이메일과 비밀번호를 입력해주세요.');
      return;
    }

    setLoading(true);
    try {
      const client = supabase as any;
      if (isSignUp) {
        const { error } = await client.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        Alert.alert('가입 완료', '이메일을 확인해 계정을 인증해주세요.');
      } else {
        const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        router.back();
      }
    } catch (e: any) {
      Alert.alert('오류', e.message ?? '다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        {/* 닫기 */}
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>

        {/* 타이틀 */}
        <Text style={styles.title}>{isSignUp ? '회원가입' : '로그인'}</Text>
        <Text style={styles.subtitle}>
          기록을 저장하려면 계정이 필요해요.{'\n'}가입은 1분이면 충분해요.
        </Text>

        {/* 카드 */}
        <View style={[styles.card, Shadow.card]}>
          <Text style={styles.fieldLabel}>이메일</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="example@email.com"
            placeholderTextColor={Colors.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
          />

          <Text style={[styles.fieldLabel, { marginTop: Spacing.md }]}>비밀번호</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="6자 이상"
            placeholderTextColor={Colors.textMuted}
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color={Colors.text} />
              : <Text style={styles.submitText}>{isSignUp ? '가입하기' : '로그인'}</Text>
            }
          </TouchableOpacity>
        </View>

        {/* 전환 링크 */}
        <TouchableOpacity onPress={() => setIsSignUp(v => !v)} style={styles.switchBtn}>
          <Text style={styles.switchText}>
            {isSignUp ? '이미 계정이 있어요 → 로그인' : '계정이 없어요 → 회원가입'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  inner: {
    flex: 1,
    padding: Spacing.xl,
    paddingTop: Spacing.xxl,
  },

  closeBtn: {
    alignSelf: 'flex-end',
    padding: Spacing.sm,
  },
  closeText: {
    fontFamily: Font.regular,
    fontSize: FontSize.lg,
    color: Colors.textMuted,
  },

  title: {
    fontFamily: Font.gmarketBold,
    fontSize: 28,
    color: Colors.text,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontFamily: Font.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },

  fieldLabel: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontFamily: Font.regular,
    fontSize: FontSize.md,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  submitBtn: {
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  submitText: {
    fontFamily: Font.bold,
    fontSize: FontSize.md,
    color: Colors.text,
  },

  switchBtn: {
    alignItems: 'center',
    marginTop: Spacing.lg,
    padding: Spacing.sm,
  },
  switchText: {
    fontFamily: Font.medium,
    fontSize: FontSize.sm,
    color: Colors.accent,
  },
});
