import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Empty, MenuItemRow, OutletCard } from '../components/ui';
import { useFavorites } from '../context/Favorites';
import { OUTLETS } from '../data/outlets';
import { RootStackParamList } from '../navigation';
import { colors, space } from '../theme';
import { isOpenAt } from '../utils/hours';

export default function FavouritesScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const fav = useFavorites();
  const outlets = OUTLETS.filter((o) => fav.outlets.includes(o.id));
  const items = OUTLETS.flatMap((o) => o.menu.filter((m) => fav.items.includes(m.id)).map((m) => ({ ...m, outlet: o })));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: space(10) }}>
        <View style={{ paddingHorizontal: space(4) }}>
          <Text style={styles.title}>Favourites</Text>
          <Text style={styles.subtitle}>Tap ♡ on any outlet or dish to save it here</Text>
        </View>
        {outlets.length === 0 && items.length === 0 && (
          <Empty title="Nothing saved yet" body="Your go-to outlets and dishes will show up here." />
        )}
        {outlets.length > 0 && (
          <View style={{ paddingHorizontal: space(4) }}>
            <Text style={styles.label}>Outlets</Text>
            {outlets.map((o) => (
              <OutletCard
                key={o.id}
                outlet={o}
                favorite
                onToggleFavorite={() => fav.toggleOutlet(o.id)}
                onPress={() => nav.navigate('Outlet', { outletId: o.id })}
              />
            ))}
          </View>
        )}
        {items.length > 0 && (
          <View>
            <Text style={[styles.label, { paddingHorizontal: space(4) }]}>Dishes</Text>
            {items.map((m) => (
              <MenuItemRow
                key={m.id}
                item={m}
                favorite
                onToggleFavorite={() => fav.toggleItem(m.id)}
                subtitle={`${m.outlet.emoji} ${m.outlet.name}${isOpenAt(m.outlet.hours) ? '' : ' · closed now'}`}
                onPress={() => nav.navigate('Outlet', { outletId: m.outlet.id })}
              />
            ))}
          </View>
        )}
      </ScrollView>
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
});
