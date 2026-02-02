// src/components/ThemedComponents.js
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {useTheme} from '../context/ThemeContext';

export const ThemedView = ({style, children, ...props}) => {
  const {theme} = useTheme();
  return (
    <View style={[{backgroundColor: theme.colors.background}, style]} {...props}>
      {children}
    </View>
  );
};

export const ThemedCard = ({style, children, ...props}) => {
  const {theme} = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.cardBg,
          borderRadius: 20,
          padding: 20,
          borderWidth: 2,
          borderColor: theme.colors.borderAccent,
        },
        style,
      ]}
      {...props}>
      {children}
    </View>
  );
};

export const ThemedText = ({style, type = 'primary', children, ...props}) => {
  const {theme} = useTheme();
  
  const textColor = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    tertiary: theme.colors.textTertiary,
    inverse: theme.colors.textInverse,
    accent: theme.colors.primaryLight,
  }[type];

  return (
    <Text style={[{color: textColor}, style]} {...props}>
      {children}
    </Text>
  );
};

export const ThemedButton = ({style, textStyle, title, onPress, variant = 'primary', ...props}) => {
  const {theme} = useTheme();
  
  const buttonStyles = {
    primary: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primaryLight,
    },
    secondary: {
      backgroundColor: theme.colors.cardBgTransparent,
      borderColor: theme.colors.borderAccent,
    },
    danger: {
      backgroundColor: 'rgba(255, 59, 48, 0.2)',
      borderColor: 'rgba(255, 59, 48, 0.5)',
    },
  };

  const textColors = {
    primary: '#FFFFFF',
    secondary: theme.colors.primaryLight,
    danger: theme.colors.danger,
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        buttonStyles[variant],
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      {...props}>
      <Text style={[styles.buttonText, {color: textColors[variant]}, textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export const ThemedSectionHeader = ({icon, title, style}) => {
  const {theme} = useTheme();
  return (
    <View style={[styles.sectionHeader, style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.sectionTitle, {color: theme.colors.textPrimary}]}>
        {title}
      </Text>
    </View>
  );
};

export const ThemedOverlay = ({style, ...props}) => {
  const {theme} = useTheme();
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        {backgroundColor: theme.colors.overlay},
        style,
      ]}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});