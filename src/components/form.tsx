import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, radius, space } from '../theme';

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ marginBottom: space(3.5) }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.faint}
        style={[styles.input, props.editable === false && styles.inputDisabled]}
        {...props}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Button({
  title,
  onPress,
  loading,
  variant = 'primary',
  disabled,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
}) {
  const v = variants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: v.bg, borderColor: v.border },
        (pressed || disabled) && { opacity: 0.6 },
      ]}
    >
      {loading ? <ActivityIndicator color={v.fg} /> : <Text style={[styles.btnText, { color: v.fg }]}>{title}</Text>}
    </Pressable>
  );
}

const variants = {
  primary: { bg: colors.primary, fg: '#fff', border: colors.primary },
  secondary: { bg: colors.card, fg: colors.ink, border: colors.line },
  danger: { bg: colors.card, fg: colors.nonveg, border: '#F1C9C4' },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
};

export function Notice({ kind, text }: { kind: 'error' | 'info' | 'success'; text: string }) {
  const c =
    kind === 'error'
      ? { bg: '#FDECEA', fg: '#A3271B' }
      : kind === 'success'
        ? { bg: '#E6F4EA', fg: '#17692F' }
        : { bg: colors.warnBg, fg: colors.warn };
  return (
    <View style={[styles.notice, { backgroundColor: c.bg }]} accessibilityLiveRegion="polite">
      <Text style={{ color: c.fg, fontSize: 13.5, lineHeight: 19 }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', color: colors.sub, marginBottom: space(1.5) },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space(3.5),
    height: 48,
    fontSize: 15,
    color: colors.ink,
  },
  inputDisabled: { backgroundColor: '#F4EEE6', color: colors.sub },
  hint: { fontSize: 12, color: colors.faint, marginTop: space(1) },
  btn: {
    height: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginTop: space(2),
  },
  btnText: { fontSize: 15.5, fontWeight: '700' },
  notice: { borderRadius: radius.md, padding: space(3), marginBottom: space(3.5) },
});
