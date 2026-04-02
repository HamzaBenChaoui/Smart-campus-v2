import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator,
  TextInput, RefreshControl, StatusBar, ScrollView
} from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import { palette, typography, spacing, radius, typeColors, statusColors } from '../constants/theme';
import { getRooms } from '../api/rooms';

const FILTER_TYPES = ['Tous', 'TD', 'TP', 'CM', 'amphi', 'labo'];

const RoomsScreen = ({ navigation }) => {
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tous');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getRooms();
      setRooms(data || []);
      setError(null);
    } catch (e) {
      setError('Impossible de charger les salles.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = rooms.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = r.name?.toLowerCase().includes(q) || (r.buildingName || '').toLowerCase().includes(q);
    const matchType   = activeFilter === 'Tous' || r.type === activeFilter;
    return matchSearch && matchType;
  });

  const libre  = rooms.filter(r => r.status === 'libre').length;
  const total  = rooms.length;

  const renderItem = ({ item }) => {
    const tc = typeColors[item.type] || { main: palette.blue, bg: 'rgba(59,130,246,0.12)' };
    const sc = statusColors[item.status] || { main: palette.muted, label: item.status };
    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('RoomDetail', { roomId: item.id })}
        activeOpacity={0.75}
        style={styles.cardWrapper}
      >
        <View style={[styles.roomCard, { borderLeftColor: tc.main }]}>
          {/* Top row */}
          <View style={styles.cardTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.roomName}>{item.name}</Text>
              <View style={styles.buildingRow}>
                <Icon name="business-outline" size={11} color={palette.muted} />
                <Text style={styles.buildingText}> {item.buildingName}</Text>
              </View>
            </View>
            {/* Status dot */}
            <View style={[styles.statusPill, { backgroundColor: sc.main + '22' }]}>
              <View style={[styles.statusDot, { backgroundColor: sc.main }]} />
              <Text style={[styles.statusText, { color: sc.main }]}>{sc.label}</Text>
            </View>
          </View>
          {/* Bottom row */}
          <View style={styles.cardBottom}>
            <View style={[styles.typePill, { backgroundColor: tc.bg }]}>
              <Text style={[styles.typeText, { color: tc.main }]}>{item.type?.toUpperCase()}</Text>
            </View>
            <View style={styles.capacityRow}>
              <Icon name="people-outline" size={13} color={palette.muted} />
              <Text style={styles.capacityText}>{item.capacity} places</Text>
            </View>
            <View style={styles.floorRow}>
              <Icon name="layers-outline" size={13} color={palette.muted} />
              <Text style={styles.capacityText}>{item.floor === 0 ? 'RDC' : `Étage ${item.floor}`}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.card} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Salles</Text>
          <Text style={styles.headerSub}>{libre}/{total} disponibles</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: palette.green + '22' }]}>
          <Text style={[styles.countText, { color: palette.green }]}>{libre} libres</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchWrapper}>
        <Icon name="search-outline" size={16} color={palette.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher une salle ou bâtiment…"
          placeholderTextColor={palette.muted}
          value={search}
          onChangeText={setSearch}
          selectionColor={palette.blue}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Icon name="close-circle" size={16} color={palette.muted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filters */}
      <View style={{ flexGrow: 0 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTER_TYPES.map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.filterChip, activeFilter === item && styles.filterChipActive]}
              onPress={() => setActiveFilter(item)}
            >
              <Text style={[styles.filterText, activeFilter === item && styles.filterTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={palette.blue} />
          <Text style={styles.loadingText}>Chargement des salles…</Text>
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
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Icon name="search-outline" size={40} color={palette.muted} />
              <Text style={styles.emptyText}>Aucune salle trouvée</Text>
            </View>
          }
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={palette.blue} />}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.navy },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingTop: 50, paddingBottom: spacing.lg,
    backgroundColor: palette.card,
    borderBottomWidth: 1, borderBottomColor: palette.border,
  },
  headerTitle: { ...typography.h2, marginBottom: 2 },
  headerSub: { ...typography.small },
  countBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.full },
  countText: { fontSize: 12, fontWeight: '700' },

  searchWrapper: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    margin: spacing.lg,
    backgroundColor: palette.surface, borderRadius: radius.lg,
    paddingHorizontal: spacing.md, height: 46,
    borderWidth: 1, borderColor: palette.border,
  },
  searchInput: { flex: 1, color: palette.white, fontSize: 14 },

  filterRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingBottom: 16 },
  filterChip: {
    marginRight: spacing.sm,
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: radius.full,
    backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border,
  },
  filterChipActive: { backgroundColor: palette.blue, borderColor: palette.blue },
  filterText: { fontSize: 12, fontWeight: '600', color: palette.muted },
  filterTextActive: { color: '#fff' },

  list: { padding: spacing.lg, paddingBottom: 32 },

  // Room card
  cardWrapper: { marginBottom: spacing.md },
  roomCard: {
    backgroundColor: palette.card, borderRadius: radius.lg,
    padding: spacing.lg, borderWidth: 1, borderColor: palette.border,
    borderLeftWidth: 4,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  roomName: { fontSize: 16, fontWeight: '700', color: palette.white, marginBottom: 4 },
  buildingRow: { flexDirection: 'row', alignItems: 'center' },
  buildingText: { fontSize: 12, color: palette.muted },
  statusPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.full, gap: 5 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardBottom: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  typePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.sm },
  typeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  capacityRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  floorRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  capacityText: { fontSize: 12, color: palette.muted },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 12 },
  loadingText: { ...typography.small, marginTop: 8 },
  errorText: { fontSize: 14, color: palette.red, textAlign: 'center' },
  emptyText: { fontSize: 14, color: palette.muted },
});

export default RoomsScreen;
