import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface SearchFiltersProps {
  onFiltersChange: (filters: any) => void;
}

const priceRanges = [
  { label: 'Any', min: 0, max: 10000 },
  { label: '$0-50', min: 0, max: 50 },
  { label: '$51-100', min: 51, max: 100 },
  { label: '$101-200', min: 101, max: 200 },
  { label: '$201+', min: 201, max: 10000 },
];

const commonAmenities = [
  'WiFi',
  'Kitchen',
  'Parking',
  'Air Conditioning',
  'Pool',
  'Gym',
  'Pet Friendly',
  'Balcony',
  'Fireplace',
  'Hot Tub'
];

export const SearchFilters: React.FC<SearchFiltersProps> = ({ onFiltersChange }) => {
  const { theme } = useTheme();
  const [selectedPriceRange, setSelectedPriceRange] = useState(priceRanges[0]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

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
    
    const filters = {
      priceRange,
      amenities: selectedAmenities
    };
    
    onFiltersChange(filters);
  };

  const handleAmenityFilter = (amenity: string) => {
    const newSelectedAmenities = selectedAmenities.includes(amenity)
      ? selectedAmenities.filter(a => a !== amenity)
      : [...selectedAmenities, amenity];
    
    setSelectedAmenities(newSelectedAmenities);
    
    const filters = {
      priceRange: selectedPriceRange,
      amenities: newSelectedAmenities
    };
    
    onFiltersChange(filters);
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

      <Text style={styles.sectionTitle}>Amenities</Text>
      <View style={styles.filtersRow}>
        {commonAmenities.map((amenity) => {
          const isActive = selectedAmenities.includes(amenity);
          
          return (
            <TouchableOpacity
              key={amenity}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => handleAmenityFilter(amenity)}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                {amenity}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};