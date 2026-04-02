import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, ActivityIndicator, Platform, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import { palette, typography, spacing, radius } from '../constants/theme';
import { getMe, logout, getStoredUser } from '../api/auth';

const MENU_ITEMS = [
  { icon: 'mail-outline',         label: 'Email',          key: 'email'     },
  { icon: 'school-outline',       label: 'Filière',        key: 'filiere'   },
  { icon: 'bookmark-outline',     label: 'Semestre',       key: 'semestre'  },
  { icon: 'at-outline',           label: 'Identifiant',    key: 'username'  },
];

const AvatarColors = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'];

const ProfileScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const cached = await getStoredUser();
        if (cached) setUser(cached);
        const fresh = await getMe();
        setUser(fresh);
      } catch (e) {
        // Use cached data if API fails
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Voulez-vous vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: async () => {
        await logout(); 
        navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
      }},
    ]);
  };

  if (loading && !user) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={palette.blue} />
    </View>
  );

  const firstName  = (user?.firstName  || user?.first_name  || '').trim();
  const lastName   = (user?.lastName   || user?.last_name   || '').trim();
  const fullName   = `${firstName} ${lastName}`.trim() || 'Étudiant';
  const initials   = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || '?';
  const avatarColor = AvatarColors[initials.charCodeAt(0) % AvatarColors.length];

  const info = {
    email:    user?.email || '—',
    filiere:  user?.filiere || '—',
    semestre: user?.semestre || '—',
    username: user?.username || '—',
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.card} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero header */}
        <View style={styles.hero}>
          <View style={[styles.avatarRing, { borderColor: avatarColor + '55' }]}>
            <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
          <Text style={styles.fullName}>{fullName}</Text>
          <View style={styles.tagsRow}>
            <View style={[styles.tag, { backgroundColor: palette.blue + '22' }]}>
              <Icon name="school-outline" size={11} color={palette.blue} />
              <Text style={[styles.tagText, { color: palette.blue }]}>{info.filiere}</Text>
            </View>
            <View style={[styles.tag, { backgroundColor: palette.purple + '22' }]}>
              <Icon name="bookmark-outline" size={11} color={palette.purple} />
              <Text style={[styles.tagText, { color: palette.purple }]}>{info.semestre}</Text>
            </View>
          </View>
        </View>

        {/* Info section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Informations</Text>
          <View style={styles.infoCard}>
            {MENU_ITEMS.map((item, i) => (
              <View key={item.key}>
                {i > 0 && <View style={styles.divider} />}
                <View style={styles.infoRow}>
                  <View style={styles.infoLeft}>
                    <View style={styles.infoIconBox}>
                      <Icon name={item.icon} size={16} color={palette.blue} />
                    </View>
                    <Text style={styles.infoLabel}>{item.label}</Text>
                  </View>
                  <Text style={styles.infoValue} numberOfLines={1}>{info[item.key]}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Compte</Text>
          <View style={styles.infoCard}>
            <TouchableOpacity style={styles.actionRow} onPress={handleLogout}>
              <View style={[styles.actionIcon, { backgroundColor: palette.red + '20' }]}>
                <Icon name="log-out-outline" size={18} color={palette.red} />
              </View>
              <Text style={styles.actionLogout}>Se déconnecter</Text>
              <Icon name="chevron-forward" size={16} color={palette.muted} />
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.version}>Smart Campus v1.0 · ENSIASD Taroudant</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.navy },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.navy },

  hero: {
    backgroundColor: palette.card,
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: spacing.xxl,
    borderBottomWidth: 1, borderBottomColor: palette.border,
    gap: spacing.md,
  },
  avatarRing: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, padding: 3 },
  avatar: { flex: 1, borderRadius: 99, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 30, fontWeight: '800', color: '#fff' },
  fullName: { ...typography.h2, marginTop: 4 },
  tagsRow: { flexDirection: 'row', gap: spacing.sm },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.full },
  tagText: { fontSize: 12, fontWeight: '700' },

  section: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.sm },
  sectionLabel: { ...typography.label },
  infoCard: { backgroundColor: palette.card, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: palette.border },

  divider: { height: 1, backgroundColor: palette.border, marginHorizontal: spacing.lg },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  infoIconBox: { width: 32, height: 32, borderRadius: radius.sm, backgroundColor: 'rgba(59,130,246,0.12)', alignItems: 'center', justifyContent: 'center' },
  infoLabel: { fontSize: 14, color: palette.white, fontWeight: '500' },
  infoValue: { fontSize: 13, color: palette.muted, maxWidth: '45%', textAlign: 'right' },

  actionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  actionIcon: { width: 36, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  actionLogout: { flex: 1, fontSize: 15, fontWeight: '600', color: palette.red },

  version: { textAlign: 'center', fontSize: 11, color: palette.dim, marginTop: spacing.xl },
});

export default ProfileScreen;
