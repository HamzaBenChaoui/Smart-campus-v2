import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, ScrollView,
  TouchableOpacity, ActivityIndicator, StatusBar, RefreshControl,
} from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import { palette, typography, spacing, radius } from '../constants/theme';
import { getStoredUser } from '../api/auth';
import { getAnnouncements } from '../api/announcements';

const TYPE_CONFIG = {
  urgent:    { icon: 'warning',              color: palette.red,    label: 'Urgent'     },
  examen:    { icon: 'school',               color: palette.amber,  label: 'Examen'     },
  evenement: { icon: 'calendar',             color: palette.green,  label: 'Événement'  },
  info:      { icon: 'information-circle',   color: palette.blue,   label: 'Info'       },
};

const FILTERS = ['Tous', 'urgent', 'examen', 'evenement', 'info'];

const AnnouncementsScreen = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('Tous');

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const user = await getStoredUser();
      const data = await getAnnouncements(user?.filiere);
      setItems(data || []);
      setError(null);
    } catch {
      setError('Impossible de charger les annonces.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'Tous' ? items : items.filter(a => a.type === filter);

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
    } catch { return ''; }
  };

  const renderItem = ({ item, index }) => {
    const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.info;
    const isUrgent = item.type === 'urgent';
    return (
      <View style={[styles.card, isUrgent && styles.cardUrgent]}>
        {/* Left colored bar */}
        <View style={[styles.accentBar, { backgroundColor: cfg.color }]} />
        <View style={styles.cardBody}>
          {/* Header */}
          <View style={styles.cardHeader}>
            <View style={[styles.iconBox, { backgroundColor: cfg.color + '22' }]}>
              <Icon name={cfg.icon} size={16} color={cfg.color} />
            </View>
            <View style={styles.metaRight}>
              <View style={[styles.typePill, { backgroundColor: cfg.color + '20' }]}>
                <Text style={[styles.typeText, { color: cfg.color }]}>{cfg.label}</Text>
              </View>
              <Text style={styles.dateText}>{formatDate(item.createdAt)}</Text>
            </View>
          </View>
          {/* Content */}
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.body} numberOfLines={isUrgent ? undefined : 3}>{item.body}</Text>
          {/* Filiere */}
          {item.targetFiliere && item.targetFiliere !== 'ALL' && (
            <View style={styles.filierePill}>
              <Icon name="school-outline" size={11} color={palette.blue} />
              <Text style={styles.filiereText}>{item.targetFiliere}</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.card} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Annonces</Text>
        <View style={[styles.countBadge, { backgroundColor: palette.amber + '22' }]}>
          <Text style={[styles.countText, { color: palette.amber }]}>{items.length} au total</Text>
        </View>
      </View>

      {/* Filter row */}
      <View style={{ flexGrow: 0 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((item) => {
            const cfg = item !== 'Tous' ? TYPE_CONFIG[item] : null;
            const isActive = filter === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.chip, isActive && { backgroundColor: cfg?.color || palette.blue, borderColor: cfg?.color || palette.blue }]}
                onPress={() => setFilter(item)}
              >
                {cfg && <Icon name={cfg.icon} size={12} color={isActive ? '#fff' : cfg.color} />}
                <Text style={[styles.chipText, isActive && { color: '#fff' }]}>
                  {item === 'Tous' ? 'Tous' : cfg?.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={palette.blue} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Icon name="cloud-offline-outline" size={48} color={palette.muted} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderItem}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<View style={styles.center}><Icon name="megaphone-outline" size={48} color={palette.muted} /><Text style={styles.emptyText}>Aucune annonce</Text></View>}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={palette.blue} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.navy },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 48, gap: 12 },
  errorText: { fontSize: 14, color: palette.red, textAlign: 'center' },
  emptyText: { fontSize: 14, color: palette.muted },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingTop: 50, paddingBottom: spacing.lg,
    backgroundColor: palette.card, borderBottomWidth: 1, borderBottomColor: palette.border,
  },
  headerTitle: { ...typography.h2 },
  countBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.full },
  countText: { fontSize: 12, fontWeight: '700' },

  filterRow: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.full,
    backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border,
  },
  chipText: { fontSize: 12, fontWeight: '600', color: palette.muted },

  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },

  card: {
    flexDirection: 'row', overflow: 'hidden',
    backgroundColor: palette.card, borderRadius: radius.lg,
    borderWidth: 1, borderColor: palette.border,
  },
  cardUrgent: { borderColor: palette.red + '55' },
  accentBar: { width: 4 },
  cardBody: { flex: 1, padding: spacing.md, gap: spacing.sm },

  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 2 },
  iconBox: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  metaRight: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  typePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm },
  typeText: { fontSize: 11, fontWeight: '700' },
  dateText: { fontSize: 11, color: palette.muted },

  title: { fontSize: 14, fontWeight: '700', color: palette.white },
  body: { fontSize: 13, color: palette.muted, lineHeight: 19 },

  filierePill: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: 'rgba(59,130,246,0.1)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm, marginTop: 2 },
  filiereText: { fontSize: 11, fontWeight: '600', color: palette.blue },
});

export default AnnouncementsScreen;
