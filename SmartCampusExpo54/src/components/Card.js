import React from 'react';
import { View, StyleSheet } from 'react-native';
import { palette, radius, shadow } from '../constants/theme';

/**
 * Card — dark glass-like surface card.
 * Replaces the old BlurView-based card which used a light theme.
 */
const Card = ({ children, style, accent }) => {
  return (
    <View style={[
      styles.base,
      accent && { borderLeftWidth: 3, borderLeftColor: accent },
      style,
    ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: palette.card,
    borderRadius: radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
    ...shadow.card,
  },
});

export default Card;
