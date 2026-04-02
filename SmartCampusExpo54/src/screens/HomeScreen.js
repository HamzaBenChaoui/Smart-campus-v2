import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, ActivityIndicator, RefreshControl, Platform,
} from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import colors from '../constants/colors';
import Card from '../components/Card';
import { getStoredUser } from '../api/auth';
import { getTodaySchedule } from '../api/schedule';

// Get greeting based on time of day
const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
};

const DAYS_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

const QUICK_LINKS = [
  { title: 'Salles',    icon: 'grid',      color: '#3B82F6', screen: 'Salles',    bg: 'rgba(59,130,246,0.12)' },
  { title: 'Planning',  icon: 'calendar',  color: '#8B5CF6', screen: 'Planing',   bg: 'rgba(139,92,246,0.12)' },
  { title: 'Annonces',  icon: 'megaphone', color: '#F59E0B', screen: 'Annonces',  bg: 'rgba(245,158,11,0.12)' },
  { title: 'Carte',     icon: 'map',       color: '#10B981', screen: 'Carte',     bg: 'rgba(16,185,129,0.12)' },
];

const TYPE_COLORS = { urgent: '#EF4444', examen: '#F59E0B', evenement: '#10B981', info: '#3B82F6' };

const HomeScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const u = await getStoredUser();
      setUser(u);
      if (u?.filiere && u?.semestre) {
        const schedule = await getTodaySchedule(u.filiere, u.semestre);
        setTodaySchedule(Array.isArray(schedule) ? schedule : []);
      }
    } catch (e) {
      console.error('HomeScreen load error:', e?.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onRefresh = () => load(true);

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.loadingText}>Chargement…</Text>
    </View>
  );

  const firstName = user?.firstName || user?.first_name || 'Étudiant';
  const filiere = user?.filiere || '';
  const semestre = user?.semestre || '';
  const today = DAYS_FR[new Date().getDay()];
  const initials = `${(user?.firstName || user?.first_name || 'E')[0]}${(user?.lastName || user?.last_name || '')[0] || ''}`.toUpperCase();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.card} />

      {/* ── Header ─────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.userName}>{firstName} </Text>
        </View>
        <TouchableOpacity style={styles.avatarBtn} onPress={() => navigation.navigate('Profil')}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.onlineDot} />
        </TouchableOpacity>
      </View>

      {/* ── Filière badge ────────────────────────────────────────── */}
      <View style={styles.filiereRow}>
        <View style={styles.filiereBadge}>
          <Icon name="school-outline" size={12} color={colors.primary} />
          <Text style={styles.filiereText}>{filiere} · {semestre}</Text>
        </View>
        <Text style={styles.dateText}>{today}, {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* ── Quick links ───────────────────────────────────────── */}
        <Text style={styles.sectionLabel}>Accès Rapide</Text>
        <View style={styles.quickGrid}>
          {QUICK_LINKS.map((q) => (
            <TouchableOpacity key={q.screen} style={styles.quickItem} onPress={() => navigation.navigate(q.screen)} activeOpacity={0.75}>
              <View style={[styles.quickCard, { borderColor: q.color + '30' }]}>
                <View style={[styles.quickIcon, { backgroundColor: q.bg }]}>
                  <Icon name={q.icon} size={22} color={q.color} />
                </View>
                <Text style={styles.quickTitle}>{q.title}</Text>
                <Icon name="chevron-forward-outline" size={12} color={colors.textMuted} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Today's schedule ─────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>Cours du jour · {today}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Planing')}>
            <Text style={styles.seeAll}>Voir tout →</Text>
          </TouchableOpacity>
        </View>

        {todaySchedule.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Pas de cours aujourd'hui</Text>
            <Text style={styles.emptySubtitle}>Profitez de votre journée libre !</Text>
          </View>
        ) : (
          todaySchedule.map((course, i) => (
            <View key={i} style={[styles.courseCard, { borderLeftColor: colors.primary }]}>
              <View style={styles.courseTime}>
                <Text style={styles.courseTimeText}>{course.startTime}</Text>
                <View style={styles.courseTimeDot} />
                <Text style={styles.courseTimeText}>{course.endTime}</Text>
              </View>
              <View style={styles.courseBody}>
                <Text style={styles.courseSubject}>{course.subject}</Text>
                <View style={styles.courseMetaRow}>
                  <Icon name="location-outline" size={12} color={colors.textMuted} />
                  <Text style={styles.courseMeta}>{course.roomName || course.room}</Text>
                  <Icon name="person-outline" size={12} color={colors.textMuted} style={{ marginLeft: 8 }} />
                  <Text style={styles.courseMeta}>{course.professor}</Text>
                </View>
              </View>
            </View>
          ))
        )}

        {/* ── Spacer ───────────────────────────────────────────── */}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, gap: 12 },
  loadingText: { fontSize: 14, color: colors.textMuted },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 56 : 44, paddingBottom: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerLeft: { gap: 2 },
  greeting: { fontSize: 13, color: colors.textMuted },
  userName: { fontSize: 22, fontWeight: '800', color: colors.text },
  avatarBtn: { position: 'relative' },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: '#10B981', borderWidth: 2, borderColor: colors.card },

  // Filière row
  filiereRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  filiereBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(59,130,246,0.12)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  filiereText: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  dateText: { fontSize: 12, color: colors.textMuted },

  scroll: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  seeAll: { fontSize: 12, color: colors.primary, fontWeight: '600' },

  // Quick links
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  quickItem: { width: '47.5%' },
  quickCard: {
    backgroundColor: colors.card, borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1,
  },
  quickIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  quickTitle: { flex: 1, fontSize: 13, fontWeight: '600', color: colors.text },

  // Empty state
  emptyCard: {
    backgroundColor: colors.card, borderRadius: 16,
    padding: 32, alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
  },
  emptyIcon: { fontSize: 36 },
  emptyTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  emptySubtitle: { fontSize: 13, color: colors.textMuted },

  // Course cards
  courseCard: {
    flexDirection: 'row', gap: 0,
    backgroundColor: colors.card, borderRadius: 12, marginBottom: 10,
    borderLeftWidth: 4, overflow: 'hidden',
    borderWidth: 1, borderColor: colors.border,
  },
  courseTime: { width: 60, backgroundColor: 'rgba(59,130,246,0.07)', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 14 },
  courseTimeText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  courseTimeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary, opacity: 0.4 },
  courseBody: { flex: 1, padding: 12, justifyContent: 'center', gap: 6 },
  courseSubject: { fontSize: 14, fontWeight: '700', color: colors.text },
  courseMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  courseMeta: { fontSize: 11, color: colors.textMuted },
});

export default HomeScreen;
