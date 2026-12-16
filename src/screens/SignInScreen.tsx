import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Notice } from '../components/form';
import { useAuth } from '../context/Auth';
import { friendlyAuthError } from '../lib/vitEmail';
import { colors, space } from '../theme';

export default function SignInScreen() {
  const auth = useAuth();
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const continueWithGoogle = async () => {
    setError(null);
    setGoogleBusy(true);
    try {
      await auth.signInWithGoogle();
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <Text style={styles.logo}>🍛</Text>
          <Text style={styles.appName}>VIT Eats</Text>
          <Text style={styles.tagline}>Every campus outlet menu, in your pocket</Text>
        </View>

        <Text style={styles.title}>Student sign-in</Text>
        <Text style={styles.sub}>Use your @vitstudent.ac.in Google account.</Text>
        {error && <Notice kind="error" text={error} />}
        <Button title="Continue with Google" onPress={continueWithGoogle}
          loading={googleBusy} disabled={googleBusy} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: space(6), flexGrow: 1, justifyContent: 'center', maxWidth: 480, width: '100%', alignSelf: 'center' },
  brand: { alignItems: 'center', marginBottom: space(8) },
  logo: { fontSize: 56 },
  appName: { fontSize: 30, fontWeight: '800', color: colors.ink, marginTop: space(1), letterSpacing: -0.5 },
  tagline: { fontSize: 14, color: colors.sub, marginTop: space(1) },
  title: { fontSize: 22, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 14, color: colors.sub, marginTop: space(1), marginBottom: space(5) },
});
