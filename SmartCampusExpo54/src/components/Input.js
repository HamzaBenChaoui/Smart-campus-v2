import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import { palette, radius } from '../constants/theme';

/**
 * Input — dark-themed text input with optional left icon,
 * label, error text, and password toggle.
 */
const Input = ({ label, error, icon, secureTextEntry, style, ...props }) => {
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={[styles.wrapper, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.row, error && styles.rowError]}>
        {icon && <Icon name={icon} size={18} color={palette.muted} style={styles.iconLeft} />}
        <TextInput
          style={styles.input}
          placeholderTextColor={palette.muted}
          secureTextEntry={hidden}
          selectionColor={palette.blue}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setHidden(h => !h)} style={styles.eyeBtn}>
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={18} color={palette.muted} />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <View style={styles.errorRow}>
          <Icon name="alert-circle-outline" size={13} color={palette.red} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 14 },
  label: {
    fontSize: 12, fontWeight: '700',
    color: palette.muted,
    textTransform: 'uppercase', letterSpacing: 0.6,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: palette.surface,
    borderWidth: 1, borderColor: palette.border,
    borderRadius: radius.md,
    paddingHorizontal: 14, height: 52,
  },
  rowError: { borderColor: palette.red },
  iconLeft: { marginRight: 10 },
  input: {
    flex: 1, color: palette.white,
    fontSize: 15, height: '100%',
  },
  eyeBtn: { padding: 4 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  errorText: { fontSize: 12, color: palette.red },
});

export default Input;
