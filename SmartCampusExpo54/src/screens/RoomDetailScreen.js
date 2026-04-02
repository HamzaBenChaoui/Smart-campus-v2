import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, TouchableOpacity, Platform,
} from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import { palette, typography, spacing, radius, typeColors, statusColors } from '../constants/theme';
import { getRoomDetail } from '../api/rooms';

const RoomDetailScreen = ({ route, navigation }) => {
  const { roomId } = route.params;
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getRoomDetail(roomId)
      .then(setRoom)
      .catch(() => setError('Impossible de charger les détails de la salle.'))
      .finally(() => setLoading(false));
  }, [roomId]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={palette.blue} /></View>;
  if (error || !room) return (
    <View style={styles.center}>
      <Icon name="cloud-offline-outline" size={48} color={palette.muted} />
      <Text style={styles.errorText}>{error || 'Salle introuvable'}</Text>
    </View>
  );

  const tc = typeColors[room.type] || { main: palette.blue, bg: 'rgba(59,130,246,0.12)' };
  const sc = statusColors[room.status] || { main: palette.muted, bg: 'rgba(100,116,139,0.12)', label: room.status };

  return (
    <View style={styles.container}>
      {/* Colored type header */}
      <View style={[styles.headerBand, { backgroundColor: tc.main + '1A' }]}>
        {/* Back button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={22} color={palette.white} />
        </TouchableOpacity>
        <View style={[styles.typeIconBox, { backgroundColor: tc.main + '33' }]}>
          <Text style={[styles.typeIconText, { color: tc.main }]}>{room.type?.toUpperCase()}</Text>
        </View>
        <Text style={styles.roomName}>{room.name}</Text>
        <Text style={styles.buildingName}>{room.buildingName}</Text>
        {/* Status */}
        <View style={[styles.statusPill, { backgroundColor: sc.main + '22', borderColor: sc.main + '44' }]}>
          <View style={[styles.statusDot, { backgroundColor: sc.main }]} />
          <Text style={[styles.statusLabel, { color: sc.main }]}>{sc.label}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick stats */}
        <View style={styles.statsRow}>
          {[
            { icon: 'people-outline',  label: 'Capacité', value: `${room.capacity} places` },
            { icon: 'layers-outline',  label: 'Étage',    value: room.floor === 0 ? 'RDC' : `Étage ${room.floor}` },
            { icon: 'resize-outline',  label: 'Type',     value: room.type?.toUpperCase() },
          ].map((s, i) => (
            <View key={i} style={styles.statBox}>
              <View style={styles.statIconBox}>
                <Icon name={s.icon} size={20} color={palette.blue} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Equipment */}
        {Array.isArray(room.equipment) && room.equipment.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Équipements</Text>
            <View style={styles.chipGrid}>
              {room.equipment.map((e, i) => (
                <View key={i} style={styles.equipChip}>
                  <Icon name="checkmark-circle" size={14} color={palette.green} />
                  <Text style={styles.equipText}>{e}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Today */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Cours d'aujourd'hui</Text>
          {Array.isArray(room.scheduleToday) && room.scheduleToday.length > 0 ? room.scheduleToday.map((s, i) => (
            <View key={i} style={[styles.courseRow, { borderLeftColor: tc.main }]}>
              <Text style={[styles.courseTime, { color: tc.main }]}>{s.startTime}–{s.endTime}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.courseSubject}>{s.subject}</Text>
                <Text style={styles.courseProf}>{s.professor} · {s.filiere}</Text>
              </View>
            </View>
          )) : (
            <View style={styles.emptyBox}>
              <Icon name="sunny-outline" size={28} color={palette.amber} />
              <Text style={styles.emptyText}>Aucun cours aujourd'hui</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.navy },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.navy, gap: 12 },
  errorText: { fontSize: 14, color: palette.red, textAlign: 'center', paddingHorizontal: 32 },

  headerBand: {
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    borderBottomWidth: 1, borderBottomColor: palette.border,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: radius.full,
    backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.md,
  },
  typeIconBox: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.sm, marginBottom: spacing.sm },
  typeIconText: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  roomName: { ...typography.h1, marginBottom: 4 },
  buildingName: { ...typography.small, marginBottom: spacing.md },
  statusPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.full, borderWidth: 1 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusLabel: { fontSize: 13, fontWeight: '700' },

  content: { padding: spacing.xl, gap: spacing.xl, paddingBottom: 40 },

  // Stats
  statsRow: { flexDirection: 'row', gap: spacing.md },
  statBox: { flex: 1, backgroundColor: palette.card, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: palette.border },
  statIconBox: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: 'rgba(59,130,246,0.12)', alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 13, fontWeight: '700', color: palette.white, textAlign: 'center' },
  statLabel: { fontSize: 11, color: palette.muted, textAlign: 'center' },

  // Sections
  section: { gap: spacing.md },
  sectionLabel: { ...typography.label },

  // Equipment
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  equipChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: palette.surface, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full, borderWidth: 1, borderColor: palette.border },
  equipText: { fontSize: 12, color: palette.white, fontWeight: '500' },

  // Courses
  courseRow: { flexDirection: 'row', gap: spacing.md, backgroundColor: palette.card, borderRadius: radius.md, padding: spacing.md, borderLeftWidth: 3, borderWidth: 1, borderColor: palette.border, alignItems: 'center' },
  courseTime: { fontSize: 12, fontWeight: '700', width: 88 },
  courseSubject: { fontSize: 14, fontWeight: '600', color: palette.white },
  courseProf: { fontSize: 12, color: palette.muted, marginTop: 3 },

  emptyBox: { alignItems: 'center', paddingVertical: 24, gap: 10 },
  emptyText: { fontSize: 14, color: palette.muted },
});

export default RoomDetailScreen;
