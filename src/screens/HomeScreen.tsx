import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, Empty, OutletCard, SearchBar } from '../components/ui';
import { useFavorites } from '../context/Favorites';
import { OUTLETS } from '../data/outlets';
import { RootStackParamList } from '../navigation';
import { colors, space } from '../theme';
import { isOpenAt } from '../utils/hours';

const FILTERS = ['All', 'Open now', 'Central', 'Academic', "Men's Hostel", "Ladies' Hostel"] as const;
type Filter = (typeof FILTERS)[number];

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Late-night cravings?';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const fav = useFavorites();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('All');

  const openCount = OUTLETS.filter((o) => isOpenAt(o.hours)).length;

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OUTLETS.filter((o) => {
      if (filter === 'Open now' && !isOpenAt(o.hours)) return false;
      if (filter !== 'All' && filter !== 'Open now' && o.zone !== filter) return false;
      if (!q) return true;
      return (
        o.name.toLowerCase().includes(q) ||
        o.location.toLowerCase().includes(q) ||
        o.cuisines.some((c) => c.toLowerCase().includes(q))
      );
    }).sort((a, b) => Number(isOpenAt(b.hours)) - Number(isOpenAt(a.hours)));
  }, [query, filter]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={data}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ paddingHorizontal: space(4), paddingBottom: space(8) }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <Text style={styles.hello}>{greeting()} 👋</Text>
            <Text style={styles.title}>What’s to eat at VIT?</Text>
            <Text style={styles.subtitle}>
              {openCount} of {OUTLETS.length} outlets open right now
            </Text>
            <View style={{ marginTop: space(4) }}>
              <SearchBar value={query} onChangeText={setQuery} placeholder="Search outlets or cuisines" />
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: space(3), marginBottom: space(4) }}
            >
              {FILTERS.map((f) => (
                <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
              ))}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => (
          <OutletCard
            outlet={item}
            favorite={fav.outlets.includes(item.id)}
            onToggleFavorite={() => fav.toggleOutlet(item.id)}
            onPress={() => nav.navigate('Outlet', { outletId: item.id })}
          />
        )}
        ListEmptyComponent={<Empty title="No outlets match" body="Try a different search or filter." />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  hello: { fontSize: 14, color: colors.sub, marginTop: space(4) },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink, marginTop: space(1), letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: colors.open, fontWeight: '600', marginTop: space(1) },
});
