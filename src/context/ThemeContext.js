// src/context/ThemeContext.js
import React, {createContext, useState, useEffect, useContext} from 'react';
import {useColorScheme} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({children}) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('system'); // 'light', 'dark', 'system'
  const [isDark, setIsDark] = useState(systemColorScheme === 'dark');

  // Load saved theme preference
  useEffect(() => {
    loadThemePreference();
  }, []);

  // Update theme when system theme or mode changes
  useEffect(() => {
    if (themeMode === 'system') {
      setIsDark(systemColorScheme === 'dark');
    } else {
      setIsDark(themeMode === 'dark');
    }
  }, [themeMode, systemColorScheme]);

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('themeMode');
      if (savedTheme) {
        setThemeMode(savedTheme);
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const changeTheme = async (mode) => {
    try {
      setThemeMode(mode);
      await AsyncStorage.setItem('themeMode', mode);
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  // Define theme colors
  const theme = {
    isDark,
    mode: themeMode,
    colors: isDark ? darkColors : lightColors,
  };

  return (
    <ThemeContext.Provider value={{theme, changeTheme}}>
      {children}
    </ThemeContext.Provider>
  );
};

// Light theme colors
const lightColors = {
  // Backgrounds
  background: '#F0F4F8',
  overlay: 'rgba(255, 255, 255, 0.3)',
  cardBg: 'rgba(255, 255, 255, 0.9)',
  cardBgTransparent: 'rgba(255, 255, 255, 0.7)',
  
  // Text
  textPrimary: '#1A1A1A',
  textSecondary: '#4A5568',
  textTertiary: '#718096',
  textInverse: '#FFFFFF',
  
  // Accent colors
  primary: '#00A8CC',
  primaryLight: '#00D4FF',
  primaryDark: '#007A99',
  
  // UI elements
  border: 'rgba(0, 0, 0, 0.1)',
  borderAccent: 'rgba(0, 212, 255, 0.3)',
  shadow: 'rgba(0, 0, 0, 0.15)',
  
  // Status colors
  success: '#00C853',
  warning: '#FF9800',
  danger: '#FF5252',
  
  // Special
  progressBar: '#FFD700',
  aquariumOverlay: 'rgba(255, 255, 255, 0.2)',
};

// Dark theme colors (your current theme)
const darkColors = {
  // Backgrounds
  background: '#0D2841',
  overlay: 'rgba(0, 0, 0, 0.4)',
  cardBg: 'rgba(0, 0, 0, 0.6)',
  cardBgTransparent: 'rgba(0, 0, 0, 0.5)',
  
  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#B0E0E6',
  textTertiary: '#718096',
  textInverse: '#1A1A1A',
  
  // Accent colors
  primary: '#00A8CC',
  primaryLight: '#00D4FF',
  primaryDark: '#007A99',
  
  // UI elements
  border: 'rgba(255, 255, 255, 0.1)',
  borderAccent: 'rgba(0, 212, 255, 0.3)',
  shadow: 'rgba(0, 212, 255, 0.3)',
  
  // Status colors
  success: '#00FF88',
  warning: '#FF9800',
  danger: '#FF6B6B',
  
  // Special
  progressBar: '#FFD700',
  aquariumOverlay: 'rgba(0, 0, 0, 0.25)',
};