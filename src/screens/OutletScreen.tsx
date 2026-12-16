import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import { Chip, Empty, HeartButton, MenuItemRow, SampleBanner, SearchBar, StatusPill } from '../components/ui';
import { useFavorites } from '../context/Favorites';
import { getOutlet } from '../data/outlets';
import { Diet } from '../data/types';
import { RootStackParamList } from '../navigation';
import { colors, radius, space } from '../theme';
import { hoursLabel } from '../utils/hours';

type Props = NativeStackScreenProps<RootStackParamList, 'Outlet'>;
type DietFilter = 'all' | Diet;

export default function OutletScreen({ route, navigation }: Props) {
  const outlet = getOutlet(route.params.outletId);
  const fav = useFavorites();
  const [query, setQuery] = useState('');
  const [diet, setDiet] = useState<DietFilter>('all');
  const listRef = useRef<SectionList>(null);

  useLayoutEffect(() => {
    if (!outlet) return;
    navigation.setOptions({
      title: outlet.name,
      headerRight: () => (
        <View style={{ paddingHorizontal: space(2) }}>
        <HeartButton
          active={fav.outlets.includes(outlet.id)}
          onPress={() => fav.toggleOutlet(outlet.id)}
          label={outlet.name}
        />
        </View>
      ),
    });
  }, [navigation, outlet, fav]);

  const sections = useMemo(() => {
    if (!outlet) return [];
    const q = query.trim().toLowerCase();
    const items = outlet.menu.filter(
      (m) => (diet === 'all' || m.diet === diet) && (!q || m.name.toLowerCase().includes(q)),
    );
    const byCat = new Map<string, typeof items>();
    items.forEach((m) => byCat.set(m.category, [...(byCat.get(m.category) ?? []), m]));
    return [...byCat.entries()].map(([title, data]) => ({ title, data }));
  }, [outlet, query, diet]);

  if (!outlet) return <Empty title="Outlet not found" />;

  const jumpTo = (index: number) =>
    listRef.current?.scrollToLocation({ sectionIndex: index, itemIndex: 0, viewOffset: 44, animated: true });

  return (
    <SectionList
      ref={listRef}
      style={{ backgroundColor: colors.bg }}
      sections={sections}
      keyExtractor={(m) => m.id}
      stickySectionHeadersEnabled
      keyboardShouldPersistTaps="handled"
      onScrollToIndexFailed={() => {}}
      ListHeaderComponent={
        <View>
          <View style={[styles.hero, { backgroundColor: outlet.color }]}>
            <Text style={styles.heroEmoji}>{outlet.emoji}</Text>
            <Text style={styles.heroName}>{outlet.name}</Text>
            <Text style={styles.heroTag}>{outlet.tagline}</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLine}>📍 {outlet.location}</Text>
            <Text style={styles.infoLine}>🕒 {hoursLabel(outlet.hours)}</Text>
            <View style={{ marginTop: space(1) }}>
              <StatusPill outlet={outlet} />
            </View>
          </View>
          {!outlet.verified && <SampleBanner />}
          <View style={{ paddingHorizontal: space(4) }}>
            <SearchBar value={query} onChangeText={setQuery} placeholder={`Search ${outlet.name}`} />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
            <Chip label="All" active={diet === 'all'} onPress={() => setDiet('all')} />
            <Chip label="🟢 Veg" active={diet === 'veg'} onPress={() => setDiet('veg')} />
            <Chip label="🟡 Egg" active={diet === 'egg'} onPress={() => setDiet('egg')} />
            <Chip label="🔴 Non-veg" active={diet === 'nonveg'} onPress={() => setDiet('nonveg')} />
          </ScrollView>
          {sections.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
              {sections.map((s, i) => (
                <Chip key={s.title} label={`${s.title} (${s.data.length})`} onPress={() => jumpTo(i)} />
              ))}
            </ScrollView>
          )}
        </View>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>
      )}
      renderItem={({ item }) => (
        <MenuItemRow
          item={item}
          favorite={fav.items.includes(item.id)}
          onToggleFavorite={() => fav.toggleItem(item.id)}
        />
      )}
      ListEmptyComponent={<Empty title="Nothing matches" body="Try another dish or diet filter." />}
      ListFooterComponent={<View style={{ height: space(10) }} />}
    />
  );
}

const styles = StyleSheet.create({
  hero: { paddingTop: space(6), paddingBottom: space(10), paddingHorizontal: space(5), alignItems: 'center' },
  heroEmoji: { fontSize: 52 },
  heroName: { fontSize: 24, fontWeight: '800', color: '#fff', marginTop: space(2), textAlign: 'center' },
  heroTag: { fontSize: 14, color: 'rgba(255,255,255,0.88)', marginTop: space(1), textAlign: 'center' },
  infoCard: {
    backgroundColor: colors.card,
    marginHorizontal: space(4),
    marginTop: -space(6),
    marginBottom: space(3),
    borderRadius: radius.lg,
    padding: space(4),
    gap: space(1.5),
    borderWidth: 1,
    borderColor: colors.line,
  },
  infoLine: { fontSize: 14, color: colors.ink },
  chips: { paddingHorizontal: space(4), marginTop: space(3) },
  sectionHeader: {
    backgroundColor: colors.bg,
    paddingHorizontal: space(4),
    paddingTop: space(5),
    paddingBottom: space(2),
  },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: colors.sub, letterSpacing: 1, textTransform: 'uppercase' },
});
