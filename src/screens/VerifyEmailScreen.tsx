import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Notice } from '../components/form';
import { useAuth } from '../context/Auth';
import { friendlyAuthError } from '../lib/vitEmail';
import { colors, space } from '../theme';

export default function VerifyEmailScreen() {
  const auth = useAuth();
  const [busy, setBusy] = useState<'check' | 'resend' | null>(null);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success' | 'info'; text: string } | null>(null);

  const check = async () => {
    setBusy('check');
    setMsg(null);
    try {
      const ok = await auth.refreshUser();
      if (!ok) setMsg({ kind: 'info', text: 'Not verified yet. Open the link in the email, then tap the button again.' });
    } catch (e) {
      setMsg({ kind: 'error', text: friendlyAuthError(e) });
    } finally {
      setBusy(null);
    }
  };

  const resend = async () => {
    setBusy('resend');
    setMsg(null);
    try {
      await auth.resendVerification();
      setMsg({ kind: 'success', text: 'Sent! Check your inbox, and the spam folder too.' });
    } catch (e) {
      setMsg({ kind: 'error', text: friendlyAuthError(e) });
    } finally {
      setBusy(null);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={styles.wrap}>
        <Text style={styles.icon}>📬</Text>
        <Text style={styles.title}>Verify your VIT email</Text>
        <Text style={styles.body}>
          We sent a verification link to{'\n'}
          <Text style={styles.email}>{auth.user?.email}</Text>
        </Text>
        <Text style={styles.body}>
          This makes sure only VIT students and staff get in. Open the link, then come back here.
        </Text>
        {msg && <Notice kind={msg.kind} text={msg.text} />}
        <Button title="I’ve verified, continue" onPress={check} loading={busy === 'check'} />
        <Button title="Resend email" variant="secondary" onPress={resend} loading={busy === 'resend'} />
        <Button title="Use a different account" variant="ghost" onPress={auth.signOut} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: space(6), paddingTop: space(14), maxWidth: 480, width: '100%', alignSelf: 'center' },
  icon: { fontSize: 60, textAlign: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: colors.ink, textAlign: 'center', marginTop: space(3) },
  body: { fontSize: 15, color: colors.sub, textAlign: 'center', marginTop: space(3), lineHeight: 22 },
  email: { color: colors.ink, fontWeight: '700' },
});
