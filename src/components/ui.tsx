import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Diet, MenuItem, Outlet } from '../data/types';
import { colors, radius, space } from '../theme';
import { isOpenAt, statusLabel } from '../utils/hours';

const dietColor: Record<Diet, string> = {
  veg: colors.veg,
  nonveg: colors.nonveg,
  egg: colors.egg,
};

/** Standard Indian veg / non-veg square marker. */
export function DietMark({ diet, size = 14 }: { diet: Diet; size?: number }) {
  const c = dietColor[diet];
  return (
    <View
      accessibilityLabel={diet === 'veg' ? 'Vegetarian' : diet === 'egg' ? 'Contains egg' : 'Non-vegetarian'}
      style={{
        width: size,
        height: size,
        borderWidth: 1.5,
        borderColor: c,
        borderRadius: 3,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ width: size * 0.45, height: size * 0.45, borderRadius: size, backgroundColor: c }} />
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.search}>
      <Text style={styles.searchIcon}>🔍</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.faint}
        style={styles.searchInput}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Clear search">
          <Text style={styles.clear}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

export function StatusPill({ outlet }: { outlet: Outlet }) {
  const open = isOpenAt(outlet.hours);
  return (
    <View style={styles.statusRow}>
      <View style={[styles.dot, { backgroundColor: open ? colors.open : colors.closed }]} />
      <Text style={[styles.statusText, { color: open ? colors.open : colors.closed }]}>
        {statusLabel(outlet.hours)}
      </Text>
    </View>
  );
}

export function HeartButton({ active, onPress, label }: { active: boolean; onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel={active ? `Remove ${label} from favourites` : `Add ${label} to favourites`}
    >
      <Text style={[styles.heart, { color: active ? colors.primary : colors.faint }]}>{active ? '♥' : '♡'}</Text>
    </Pressable>
  );
}

export function OutletCard({
  outlet,
  favorite,
  onToggleFavorite,
  onPress,
}: {
  outlet: Outlet;
  favorite: boolean;
  onToggleFavorite: () => void;
  onPress: () => void;
}) {
  const open = isOpenAt(outlet.hours);
  const prices = outlet.menu.map((m) => m.price);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }, !open && { opacity: 0.75 }]}
    >
      <View style={[styles.emojiTile, { backgroundColor: outlet.color + '22' }]}>
        <Text style={styles.emoji}>{outlet.emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {outlet.name}
          </Text>
          <HeartButton active={favorite} onPress={onToggleFavorite} label={outlet.name} />
        </View>
        <Text style={styles.cardSub} numberOfLines={1}>
          📍 {outlet.location}
        </Text>
        <Text style={styles.cardCuisine} numberOfLines={1}>
          {outlet.cuisines.join(' · ')} · ₹{Math.min(...prices)}–{Math.max(...prices)}
        </Text>
        <View style={[styles.rowBetween, { marginTop: space(2) }]}>
          <StatusPill outlet={outlet} />
          {!outlet.verified && <Text style={styles.sampleTag}>SAMPLE MENU</Text>}
        </View>
      </View>
    </Pressable>
  );
}

export function MenuItemRow({
  item,
  favorite,
  onToggleFavorite,
  subtitle,
  onPress,
}: {
  item: MenuItem;
  favorite: boolean;
  onToggleFavorite: () => void;
  subtitle?: string;
  onPress?: () => void;
}) {
  const Row: React.ElementType = onPress ? Pressable : View;
  return (
    <Row onPress={onPress} style={styles.itemRow}>
      <View style={{ paddingTop: 3 }}>
        <DietMark diet={item.diet} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemName}>
          {item.name}
          {item.popular ? <Text style={styles.popular}>  ★ Popular</Text> : null}
        </Text>
        {subtitle ? <Text style={styles.itemSub}>{subtitle}</Text> : null}
      </View>
      <Text style={styles.price}>₹{item.price}</Text>
      <HeartButton active={favorite} onPress={onToggleFavorite} label={item.name} />
    </Row>
  );
}

export function SampleBanner() {
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerText}>
        Sample menu: the items and prices here haven’t been checked on campus yet and may be out of date.
      </Text>
    </View>
  );
}

export function Empty({ title, body }: { title: string; body?: string }) {
  return (
    <View style={{ alignItems: 'center', padding: space(10) }}>
      <Text style={{ fontSize: 36, marginBottom: space(2) }}>🍽️</Text>
      <Text style={{ fontSize: 16, fontWeight: '700', color: colors.ink, textAlign: 'center' }}>{title}</Text>
      {body ? (
        <Text style={{ fontSize: 14, color: colors.sub, textAlign: 'center', marginTop: space(1) }}>{body}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: space(3.5),
    paddingVertical: space(2),
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    marginRight: space(2),
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  chipTextActive: { color: '#fff' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: space(3),
    height: 46,
  },
  searchIcon: { fontSize: 15, marginRight: space(2) },
  searchInput: { flex: 1, fontSize: 15, color: colors.ink, height: '100%' },
  clear: { fontSize: 15, color: colors.faint, paddingHorizontal: space(1) },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4, marginRight: space(1.5) },
  statusText: { fontSize: 12, fontWeight: '600' },
  heart: { fontSize: 22, lineHeight: 24 },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: space(3.5),
    marginBottom: space(3),
    borderWidth: 1,
    borderColor: colors.line,
    gap: space(3.5),
  },
  emojiTile: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 32 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space(2) },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.ink, flex: 1 },
  cardSub: { fontSize: 13, color: colors.sub, marginTop: 2 },
  cardCuisine: { fontSize: 12, color: colors.faint, marginTop: 2 },
  sampleTag: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: colors.warn,
    backgroundColor: colors.warnBg,
    paddingHorizontal: space(1.5),
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space(3),
    paddingVertical: space(3.5),
    paddingHorizontal: space(4),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    backgroundColor: colors.card,
  },
  itemName: { fontSize: 15, color: colors.ink, fontWeight: '500' },
  popular: { fontSize: 12, color: colors.primary, fontWeight: '700' },
  itemSub: { fontSize: 12, color: colors.sub, marginTop: 2 },
  price: { fontSize: 15, fontWeight: '700', color: colors.ink, minWidth: 44, textAlign: 'right' },
  banner: {
    backgroundColor: colors.warnBg,
    borderRadius: radius.md,
    padding: space(3),
    marginHorizontal: space(4),
    marginBottom: space(3),
  },
  bannerText: { fontSize: 12.5, color: colors.warn, lineHeight: 18 },
});
