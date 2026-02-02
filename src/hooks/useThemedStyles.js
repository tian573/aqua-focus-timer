// src/hooks/useThemedStyles.js
import {useMemo} from 'react';
import {useTheme} from '../context/ThemeContext';

/**
 * Hook to create themed styles
 * Usage: const styles = useThemedStyles(createStyles);
 * 
 * @param {Function} styleCreator - Function that receives colors and returns StyleSheet
 * @returns {Object} - The created styles
 */
export const useThemedStyles = (styleCreator) => {
  const {theme} = useTheme();
  
  return useMemo(() => {
    return styleCreator(theme.colors);
  }, [theme.colors, styleCreator]);
};

// Alternative: Get colors directly
export const useThemedColors = () => {
  const {theme} = useTheme();
  return theme.colors;
};