/**
 * theme.js — Design token system for Smart Campus mobile app
 * Inspired by: Linear, Notion, Apple dark mode
 */

import { Platform } from 'react-native';

export const palette = {
  navy:    '#0B0F1A',
  card:    '#141929',
  surface: '#1A2236',
  border:  '#1E2840',
  blue:    '#3B82F6',
  blueLight:'#60A5FA',
  purple:  '#8B5CF6',
  green:   '#10B981',
  amber:   '#F59E0B',
  red:     '#EF4444',
  white:   '#F8FAFC',
  muted:   '#64748B',
  dim:     '#334155',
};

export const typography = {
  h1:    { fontSize: 28, fontWeight: '800', color: palette.white, letterSpacing: -0.5 },
  h2:    { fontSize: 22, fontWeight: '700', color: palette.white, letterSpacing: -0.3 },
  h3:    { fontSize: 17, fontWeight: '700', color: palette.white },
  h4:    { fontSize: 15, fontWeight: '600', color: palette.white },
  body:  { fontSize: 14, fontWeight: '400', color: palette.white, lineHeight: 21 },
  small: { fontSize: 12, fontWeight: '500', color: palette.muted },
  label: { fontSize: 11, fontWeight: '700', color: palette.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
};

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
};

export const radius = {
  sm: 8, md: 12, lg: 16, xl: 20, full: 999,
};

export const shadow = Platform.OS === 'android' ? {} : {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
};

// Type → color mapping used across Rooms and Schedule
export const typeColors = {
  TD:    { main: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
  TP:    { main: '#10B981', bg: 'rgba(16,185,129,0.12)' },
  CM:    { main: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
  amphi: { main: '#EF4444', bg: 'rgba(239,68,68,0.12)'  },
  labo:  { main: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
};

// Status → color mapping for rooms
export const statusColors = {
  libre:    { main: '#10B981', bg: 'rgba(16,185,129,0.12)',  label: 'Libre'    },
  occupee:  { main: '#EF4444', bg: 'rgba(239,68,68,0.12)',   label: 'Occupée'  },
  reservee: { main: '#F59E0B', bg: 'rgba(245,158,11,0.12)',  label: 'Réservée' },
};
