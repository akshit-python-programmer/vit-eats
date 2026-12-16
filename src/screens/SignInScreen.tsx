import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Field, Notice } from '../components/form';
import { useAuth } from '../context/Auth';
import { friendlyAuthError, isVitEmail } from '../lib/vitEmail';
import { colors, space } from '../theme';

type Mode = 'signin' | 'signup' | 'reset';

export default function SignInScreen() {
  const auth = useAuth();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setInfo(null);
  };

  const emailLooksWrong = email.includes('@') && email.trim().length > 5 && !isVitEmail(email);

  const continueWithGoogle = async () => {
    setError(null);
    setInfo(null);
    setGoogleBusy(true);
    try {
      await auth.signInWithGoogle();
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setGoogleBusy(false);
    }
  };

  const submit = async () => {
    if (busy || googleBusy) return;
    setError(null);
    setInfo(null);
    if (!isVitEmail(email)) {
      setError('Only VIT emails can sign in: use your @vitstudent.ac.in (students) or @vit.ac.in (staff) address.');
      return;
    }
    if (mode === 'signup' && password !== confirm) {
      setError('Passwords don’t match.');
      return;
    }
    if (mode !== 'reset' && password.length < 6) {
      setError('Password should be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signin') await auth.signIn(email, password);
      else if (mode === 'signup') await auth.signUp(email, password);
      else {
        await auth.resetPassword(email);
        setInfo(`If an account exists for ${email.trim()}, a reset link is on its way. Check your VIT inbox (and spam).`);
      }
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setBusy(false);
    }
  };

  const title = mode === 'signin' ? 'Welcome back' : mode === 'signup' ? 'Create your account' : 'Reset password';
  const cta = mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Text style={styles.logo}>🍛</Text>
            <Text style={styles.appName}>VIT Eats</Text>
            <Text style={styles.tagline}>Every campus outlet menu, in your pocket</Text>
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.sub}>
            {mode === 'reset'
              ? 'We’ll email you a link to set a new password.'
              : 'For VIT students and staff only. Use your college email.'}
          </Text>

          {error && <Notice kind="error" text={error} />}
          {info && <Notice kind="success" text={info} />}

          <Field
            label="VIT email"
            value={email}
            onChangeText={setEmail}
            placeholder="firstname.lastname2024@vitstudent.ac.in"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="username"
            hint={emailLooksWrong ? 'This isn’t a VIT address: it must end in @vitstudent.ac.in or @vit.ac.in' : undefined}
          />
          {mode !== 'reset' && (
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="At least 6 characters"
              secureTextEntry
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              textContentType={mode === 'signup' ? 'newPassword' : 'password'}
              onSubmitEditing={mode === 'signin' ? submit : undefined}
            />
          )}
          {mode === 'signup' && (
            <Field
              label="Confirm password"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              autoComplete="new-password"
              textContentType="newPassword"
              onSubmitEditing={submit}
            />
          )}

          <Button title={cta} onPress={submit} loading={busy} disabled={googleBusy} />
          {mode !== 'reset' && (
            <Button title="Continue with Google" variant="secondary" onPress={continueWithGoogle}
              loading={googleBusy} disabled={busy || googleBusy} />
          )}

          {mode === 'signin' && (
            <Pressable onPress={() => switchMode('reset')} style={styles.linkRow}>
              <Text style={styles.link}>Forgot password?</Text>
            </Pressable>
          )}

          <View style={styles.switchRow}>
            {mode === 'signin' ? (
              <>
                <Text style={styles.switchText}>New here? </Text>
                <Pressable onPress={() => switchMode('signup')}>
                  <Text style={styles.link}>Create an account</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.switchText}>{mode === 'signup' ? 'Already have an account? ' : ''}</Text>
                <Pressable onPress={() => switchMode('signin')}>
                  <Text style={styles.link}>{mode === 'signup' ? 'Sign in' : '← Back to sign in'}</Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: space(6), paddingTop: space(8), maxWidth: 480, width: '100%', alignSelf: 'center' },
  brand: { alignItems: 'center', marginBottom: space(8) },
  logo: { fontSize: 56 },
  appName: { fontSize: 30, fontWeight: '800', color: colors.ink, marginTop: space(1), letterSpacing: -0.5 },
  tagline: { fontSize: 14, color: colors.sub, marginTop: space(1) },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 14, color: colors.sub, marginTop: space(1), marginBottom: space(5) },
  linkRow: { alignItems: 'center', marginTop: space(4) },
  link: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: space(6) },
  switchText: { color: colors.sub, fontSize: 14 },
});
