import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, StatusBar,
} from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import { palette, typography, spacing, radius, typeColors } from '../constants/theme';
import { getStoredUser } from '../api/auth';
import { getWeeklySchedule } from '../api/schedule';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
const SLOTS = ['08:00–10:00', '10:00–12:00', '14:00–16:00', '16:00–18:00'];
const SLOT_LABELS = ['08h', '10h', '14h', '16h'];

const ScheduleScreen = () => {
  const [schedule, setSchedule] = useState({});
  const [filiere, setFiliere] = useState('IL');
  const [semestre, setSemestre] = useState('S1');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDay, setSelectedDay] = useState(Math.min(new Date().getDay() - 1, 4)); // Mon=0

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const user = await getStoredUser();
        const fil = user?.filiere || 'IL';
        const sem = user?.semestre || 'S1';
        setFiliere(fil);
        setSemestre(sem);
        const data = await getWeeklySchedule(fil, sem, 10);
        setSchedule(data || {});
      } catch(e) {
        setError('Impossible de charger l\'emploi du temps.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={palette.blue} />
      <Text style={styles.loadingText}>Chargement du planning…</Text>
    </View>
  );

  if (error) return (
    <View style={styles.center}>
      <Icon name="calendar-outline" size={48} color={palette.muted} />
      <Text style={styles.errorText}>{error}</Text>
    </View>
  );

  const currentDayName = DAYS[selectedDay >= 0 ? selectedDay : 0];
  const dayData = schedule[currentDayName] || {};
  const totalCourses = Object.keys(dayData).length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.card} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Planning</Text>
          <Text style={styles.headerSub}>{filiere} · Semaine 10</Text>
        </View>
        <View style={[styles.courseBadge, { backgroundColor: palette.purple + '22' }]}>
          <Icon name="book-outline" size={12} color={palette.purple} />
          <Text style={[styles.courseCount, { color: palette.purple }]}>{totalCourses} cours</Text>
        </View>
      </View>

      {/* Day selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dayScroll}
        contentContainerStyle={styles.dayRow}
      >
        {DAYS.map((day, i) => {
          const count = Object.keys(schedule[day] || {}).length;
          const isActive = selectedDay === i;
          return (
            <TouchableOpacity
              key={day}
              style={[styles.dayBtn, isActive && styles.dayBtnActive]}
              onPress={() => setSelectedDay(i)}
            >
              <Text style={[styles.dayLabel, isActive && styles.dayLabelActive]}>{day.slice(0, 3)}</Text>
              {count > 0 && (
                <View style={[styles.dayCourseCount, isActive && styles.dayCourseCountActive]}>
                  <Text style={[styles.dayCourseNum, isActive && { color: palette.blue }]}>{count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Schedule for selected day */}
      <ScrollView contentContainerStyle={styles.slots} showsVerticalScrollIndicator={false}>
        {SLOTS.map((slot, i) => {
          const course = dayData[slot];
          const tc = course ? (typeColors[course.type] || typeColors.TD) : null;
          return (
            <View key={slot} style={styles.slotRow}>
              {/* Time label */}
              <View style={styles.timeLabelBox}>
                <Text style={styles.timeLabel}>{SLOT_LABELS[i]}</Text>
                <View style={styles.timeLine} />
              </View>
              {/* Course or empty */}
              {course ? (
                <View style={[styles.courseCard, { borderLeftColor: tc.main }]}>
                  <View style={[styles.courseType, { backgroundColor: tc.bg }]}>
                    <Text style={[styles.courseTypeText, { color: tc.main }]}>{course.type || 'COURS'}</Text>
                  </View>
                  <Text style={styles.courseSubject}>{course.subject}</Text>
                  <View style={styles.courseMeta}>
                    <View style={styles.metaItem}>
                      <Icon name="location-outline" size={12} color={palette.muted} />
                      <Text style={styles.metaText}>{course.roomName || course.room}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Icon name="person-outline" size={12} color={palette.muted} />
                      <Text style={styles.metaText}>{course.professor}</Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.emptySlot}>
                  <Text style={styles.emptySlotText}>Libre</Text>
                </View>
              )}
            </View>
          );
        })}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.navy },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.navy, gap: 12 },
  loadingText: { ...typography.small },
  errorText: { fontSize: 14, color: palette.red, textAlign: 'center', paddingHorizontal: 40 },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, paddingTop: 50, paddingBottom: spacing.lg,
    backgroundColor: palette.card, borderBottomWidth: 1, borderBottomColor: palette.border,
  },
  headerTitle: { ...typography.h2, marginBottom: 2 },
  headerSub: { ...typography.small },
  courseBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full },
  courseCount: { fontSize: 12, fontWeight: '700' },

  dayScroll: { flexGrow: 0, backgroundColor: palette.card, borderBottomWidth: 1, borderBottomColor: palette.border },
  dayRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm },
  dayBtn: {
    alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: radius.full, backgroundColor: palette.surface,
    borderWidth: 1, borderColor: palette.border, gap: 4,
  },
  dayBtnActive: { backgroundColor: palette.blue, borderColor: palette.blue },
  dayLabel: { fontSize: 13, fontWeight: '600', color: palette.muted },
  dayLabelActive: { color: '#fff' },
  dayCourseCount: { backgroundColor: palette.border, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  dayCourseCountActive: { backgroundColor: 'rgba(255,255,255,0.2)' },
  dayCourseNum: { fontSize: 10, fontWeight: '700', color: palette.muted },

  slots: { padding: spacing.xl, gap: spacing.md },
  slotRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', minHeight: 80 },

  timeLabelBox: { width: 32, alignItems: 'center', paddingTop: 12 },
  timeLabel: { fontSize: 11, fontWeight: '700', color: palette.muted },
  timeLine: { flex: 1, width: 1, backgroundColor: palette.border, marginTop: 6 },

  courseCard: {
    flex: 1, backgroundColor: palette.card,
    borderRadius: radius.md, padding: spacing.md,
    borderLeftWidth: 4, borderWidth: 1, borderColor: palette.border,
    gap: 6,
  },
  courseType: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.sm },
  courseTypeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  courseSubject: { fontSize: 14, fontWeight: '700', color: palette.white },
  courseMeta: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: palette.muted },

  emptySlot: {
    flex: 1, borderRadius: radius.md, paddingVertical: spacing.lg,
    alignItems: 'center', borderWidth: 1.5, borderColor: palette.border,
    borderStyle: 'dashed',
  },
  emptySlotText: { fontSize: 12, color: palette.dim, fontWeight: '500' },
});

export default ScheduleScreen;
