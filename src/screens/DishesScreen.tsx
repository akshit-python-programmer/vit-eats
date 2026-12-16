import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, Empty, MenuItemRow, SearchBar } from '../components/ui';
import { useAuth } from '../context/Auth';
import { useFavorites } from '../context/Favorites';
import { OUTLETS } from '../data/outlets';
import { RootStackParamList } from '../navigation';
import { colors, space } from '../theme';
import { isOpenAt } from '../utils/hours';

const ALL_ITEMS = OUTLETS.flatMap((o) => o.menu.map((m) => ({ ...m, outlet: o })));
const SUGGESTIONS = ['Maggi', 'Coffee', 'Biryani', 'Momos', 'Dosa', 'Shake', 'Roll', 'Fried Rice'];

type Sort = 'relevance' | 'price';

export default function DishesScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const fav = useFavorites();
  const [query, setQuery] = useState('');
  // null = follow the profile's food preference until the user taps the chip.
  const [vegChoice, setVegChoice] = useState<boolean | null>(null);
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('price');
  const diet = useAuth().profile?.diet;
  const vegOnly = vegChoice ?? diet === 'veg';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = ALL_ITEMS.filter((m) => {
      if (vegOnly && m.diet !== 'veg') return false;
      if (openOnly && !isOpenAt(m.outlet.hours)) return false;
      if (!q) return !!m.popular;
      return m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q);
    });
    if (sort === 'price') list = [...list].sort((a, b) => a.price - b.price);
    return list;
  }, [query, vegOnly, openOnly, sort]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <FlatList
        data={results}
        keyExtractor={(m) => m.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ paddingHorizontal: space(4) }}>
            <Text style={styles.title}>Find a dish</Text>
            <Text style={styles.subtitle}>Compare prices across every outlet on campus</Text>
            <View style={{ marginTop: space(4) }}>
              <SearchBar value={query} onChangeText={setQuery} placeholder="Try “cold coffee” or “maggi”" />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: space(3) }}>
              <Chip label="Cheapest first" active={sort === 'price'} onPress={() => setSort(sort === 'price' ? 'relevance' : 'price')} />
              <Chip label="🟢 Veg only" active={vegOnly} onPress={() => setVegChoice(!vegOnly)} />
              <Chip label="Open now" active={openOnly} onPress={() => setOpenOnly(!openOnly)} />
            </ScrollView>
            {!query && (
              <>
                <Text style={styles.label}>Quick searches</Text>
                <View style={styles.suggestWrap}>
                  {SUGGESTIONS.map((s) => (
                    <Chip key={s} label={s} onPress={() => setQuery(s)} />
                  ))}
                </View>
              </>
            )}
            <Text style={styles.label}>
              {query ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Popular on campus'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <MenuItemRow
            item={item}
            favorite={fav.items.includes(item.id)}
            onToggleFavorite={() => fav.toggleItem(item.id)}
            subtitle={`${item.outlet.emoji} ${item.outlet.name}${isOpenAt(item.outlet.hours) ? '' : ' · closed now'}`}
            onPress={() => nav.navigate('Outlet', { outletId: item.outlet.id })}
          />
        )}
        ListEmptyComponent={<Empty title={`No “${query}” on campus`} body="Check the spelling or try something similar." />}
        ListFooterComponent={<View style={{ height: space(10) }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', color: colors.ink, marginTop: space(4), letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: colors.sub, marginTop: space(1) },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.sub,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: space(5),
    marginBottom: space(2),
  },
  suggestWrap: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space(2) },
});
