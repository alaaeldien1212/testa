import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { Property } from '@/types';
import { mockProperties } from '@/data/mockData';

interface SearchFiltersProps {
  onFiltersChange: (properties: Property[]) => void;
}

const priceRanges = [
  { label: 'Any', min: 0, max: 10000 },
  { label: '$0-50', min: 0, max: 50 },
  { label: '$51-100', min: 51, max: 100 },
  { label: '$101-200', min: 101, max: 200 },
  { label: '$201+', min: 201, max: 10000 },
];

export const SearchFilters: React.FC<SearchFiltersProps> = ({ onFiltersChange }) => {
  const { theme } = useTheme();
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRanges[0]);

  const styles = StyleSheet.create({
    container: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 12,
    },
    filtersRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 16,
    },
    filterChip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    filterChipActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    filterText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    filterTextActive: {
      color: theme.background,
    },
  });

  const handlePriceFilter = (priceRange: typeof priceRanges[0]) => {
    setSelectedPriceRange(priceRange);
    
    const filtered = mockProperties.filter(property => 
      property.price >= priceRange.min && property.price <= priceRange.max
    );
    
    onFiltersChange(filtered);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Price Range</Text>
      <View style={styles.filtersRow}>
        {priceRanges.map((range) => {
          const isActive = selectedPriceRange.label === range.label;
          
          return (
            <TouchableOpacity
              key={range.label}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => handlePriceFilter(range)}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {range.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};