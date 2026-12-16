import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, space } from '../theme';

/** Shown to developers when .env hasn't been filled in yet. */
export default function SetupNeededScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: space(6), paddingTop: space(12) }}>
        <Text style={{ fontSize: 48, textAlign: 'center' }}>🔧</Text>
        <Text style={styles.title}>Firebase isn’t set up yet</Text>
        <Text style={styles.body}>
          Copy <Text style={styles.code}>.env.example</Text> to <Text style={styles.code}>.env</Text>, paste in your
          Firebase project’s web config, then restart with <Text style={styles.code}>npx expo start -c</Text>.
        </Text>
        <Text style={styles.body}>The README has step-by-step instructions.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: colors.ink, textAlign: 'center', marginTop: space(3) },
  body: { fontSize: 15, color: colors.sub, textAlign: 'center', marginTop: space(3), lineHeight: 22 },
  code: {
    fontFamily: 'Courier',
    backgroundColor: colors.line,
    color: colors.ink,
    borderRadius: radius.sm,
  },
});
