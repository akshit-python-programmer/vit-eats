import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Field, Notice } from '../components/form';
import { Chip } from '../components/ui';
import { DietPref, EditableProfile, useAuth, usesGoogleOnly } from '../context/Auth';
import { useFavorites } from '../context/Favorites';
import { friendlyAuthError } from '../lib/vitEmail';
import { colors, radius, space } from '../theme';

const DIET_LABEL: Record<DietPref, string> = { any: 'No preference', veg: '🟢 Vegetarian', nonveg: '🔴 Non-veg' };
const REG_NO = /^\d{2}[A-Z]{3}\d{4}$/; // e.g. 23BCE1234

function initials(name: string, email: string) {
  const src = name.trim() || email;
  const parts = src.split(/[\s.@]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '🙂';
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, !value && { color: colors.faint }]} numberOfLines={1}>
        {value || 'Not set'}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const auth = useAuth();
  const googleOnly = usesGoogleOnly(auth.user);
  const fav = useFavorites();
  const p = auth.profile;
  const email = auth.user?.email ?? '';

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<EditableProfile>({ name: '', regNo: '', hostel: '', phone: '', diet: 'any' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success' | 'info'; text: string } | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [deletePw, setDeletePw] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteErr, setDeleteErr] = useState<string | null>(null);

  const startEditing = () => {
    if (!p) return;
    setForm({ name: p.name, regNo: p.regNo, hostel: p.hostel, phone: p.phone, diet: p.diet });
    setMsg(null);
    setEditing(true);
  };

  const set = (k: keyof EditableProfile) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setMsg(null);
    if (!form.name.trim()) return setMsg({ kind: 'error', text: 'Please enter your name.' });
    const reg = form.regNo.trim().toUpperCase();
    if (reg && !REG_NO.test(reg))
      return setMsg({ kind: 'error', text: 'Registration number should look like 23BCE1234.' });
    if (form.phone.trim() && !/^\+?[0-9 ]{10,15}$/.test(form.phone.trim()))
      return setMsg({ kind: 'error', text: 'Phone number should be 10 digits.' });
    setSaving(true);
    try {
      await auth.saveProfile(form);
      setEditing(false);
      setMsg({ kind: 'success', text: 'Profile saved.' });
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (e) {
      setMsg({ kind: 'error', text: friendlyAuthError(e) });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    setMsg(null);
    try {
      await auth.resetPassword(email);
      setMsg({ kind: 'success', text: `We’ve emailed a password-reset link to ${email}.` });
    } catch (e) {
      setMsg({ kind: 'error', text: friendlyAuthError(e) });
    }
  };

  const confirmDelete = async () => {
    setDeleteErr(null);
    setDeleteBusy(true);
    try {
      await auth.deleteAccount(deletePw);
    } catch (e) {
      setDeleteErr(friendlyAuthError(e));
      setDeleteBusy(false);
    }
  };

  const memberSince = p?.createdAt?.toDate?.().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Profile</Text>

          {/* Header card */}
          <View style={styles.hero}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(p?.name ?? '', email)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={1}>
                {p?.name || 'VIT foodie'}
              </Text>
              <Text style={styles.email} numberOfLines={1}>
                {email}
              </Text>
              <View style={styles.badges}>
                <Text style={[styles.badge, styles.badgeOk]}>✓ VIT verified</Text>
                <Text style={styles.badge}>{p?.role === 'staff' ? 'Staff' : 'Student'}</Text>
                {p?.batch ? <Text style={styles.badge}>Batch {p.batch}</Text> : null}
              </View>
            </View>
          </View>

          {msg && <Notice kind={msg.kind} text={msg.text} />}

          {/* Details */}
          <View style={styles.sectionHead}>
            <Text style={styles.section}>Your details</Text>
            {!editing && p && (
              <Text style={styles.edit} onPress={startEditing} accessibilityRole="button">
                Edit
              </Text>
            )}
          </View>

          {!p ? (
            <View style={styles.card}>
              <Text style={{ color: colors.sub }}>Loading your profile…</Text>
            </View>
          ) : editing ? (
            <View style={styles.card}>
              <Field label="Full name" value={form.name} onChangeText={set('name')} autoComplete="name" />
              <Field
                label="Registration number"
                value={form.regNo}
                onChangeText={set('regNo')}
                placeholder="23BCE1234"
                autoCapitalize="characters"
                autoCorrect={false}
              />
              <Field
                label="Hostel block & room"
                value={form.hostel}
                onChangeText={set('hostel')}
                placeholder="e.g. MH Q-Block 512, or Day scholar"
              />
              <Field
                label="Phone (optional)"
                value={form.phone}
                onChangeText={set('phone')}
                placeholder="10-digit mobile number"
                keyboardType="phone-pad"
                autoComplete="tel"
              />
              <Text style={styles.fieldLabel}>Food preference</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space(2), marginBottom: space(2) }}>
                {(Object.keys(DIET_LABEL) as DietPref[]).map((d) => (
                  <Chip key={d} label={DIET_LABEL[d]} active={form.diet === d} onPress={() => setForm((f) => ({ ...f, diet: d }))} />
                ))}
              </View>
              <Text style={styles.hint}>Choosing Vegetarian turns on “Veg only” in dish search automatically.</Text>
              <Button title="Save changes" onPress={save} loading={saving} />
              <Button title="Cancel" variant="ghost" onPress={() => { setEditing(false); setMsg(null); }} />
            </View>
          ) : (
            <View style={styles.card}>
              <Row label="Name" value={p.name} />
              <Row label="Reg. number" value={p.regNo} />
              <Row label="Hostel" value={p.hostel} />
              <Row label="Phone" value={p.phone} />
              <Row label="Food preference" value={DIET_LABEL[p.diet]} />
            </View>
          )}

          {/* Activity */}
          <Text style={styles.section}>Your activity</Text>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{fav.outlets.length}</Text>
              <Text style={styles.statLabel}>Favourite outlets</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{fav.items.length}</Text>
              <Text style={styles.statLabel}>Saved dishes</Text>
            </View>
          </View>

          {/* Account */}
          <Text style={styles.section}>Account</Text>
          <View style={styles.card}>
            <Row label="Email" value={email} />
            <Row label="Member since" value={memberSince} />
            {!googleOnly && <Button title="Change password" variant="secondary" onPress={changePassword} />}
            <Button title="Sign out" variant="secondary" onPress={auth.signOut} />
          </View>

          {/* Danger zone */}
          <Text style={styles.section}>Danger zone</Text>
          <View style={styles.card}>
            {!deleting ? (
              <Button title="Delete my account" variant="danger" onPress={() => setDeleting(true)} />
            ) : (
              <>
                <Text style={{ color: colors.ink, fontSize: 14, marginBottom: space(3), lineHeight: 20 }}>
                  This permanently deletes your account and profile. {googleOnly ? 'Confirm with Google.' : 'Enter your password to confirm.'}
                </Text>
                {deleteErr && <Notice kind="error" text={deleteErr} />}
                {!googleOnly && <Field label="Password" value={deletePw} onChangeText={setDeletePw} secureTextEntry />}
                <Button title="Permanently delete" variant="danger" onPress={confirmDelete} loading={deleteBusy} disabled={deleteBusy || (!googleOnly && !deletePw)} />
                <Button title="Keep my account" variant="ghost" onPress={() => { setDeleting(false); setDeletePw(''); setDeleteErr(null); }} />
              </>
            )}
          </View>

          <Text style={styles.footer}>VIT Eats · v1.0 · Menus are community-maintained and may change.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: space(4), paddingBottom: space(12) },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink, marginTop: space(0), marginBottom: space(4), letterSpacing: -0.5 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(4),
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space(4),
    marginBottom: space(4),
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  name: { fontSize: 19, fontWeight: '800', color: colors.ink },
  email: { fontSize: 13, color: colors.sub, marginTop: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: space(1.5), marginTop: space(2) },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.sub,
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingHorizontal: space(2),
    paddingVertical: 3,
    overflow: 'hidden',
  },
  badgeOk: { color: '#17692F', backgroundColor: '#E6F4EA' },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  section: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.sub,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: space(4),
    marginBottom: space(2),
  },
  edit: { color: colors.primary, fontWeight: '700', fontSize: 15, marginBottom: space(2) },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space(4),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: space(2.5),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    gap: space(3),
  },
  rowLabel: { fontSize: 14, color: colors.sub },
  rowValue: { fontSize: 14, color: colors.ink, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: colors.sub, marginBottom: space(1.5) },
  hint: { fontSize: 12, color: colors.faint, marginBottom: space(2) },
  stats: { flexDirection: 'row', gap: space(3) },
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space(4),
  },
  statNum: { fontSize: 26, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 13, color: colors.sub, marginTop: 2 },
  footer: { fontSize: 12, color: colors.faint, textAlign: 'center', marginTop: space(8) },
});
