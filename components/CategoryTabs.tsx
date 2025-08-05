import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { Chrome as Home, Mountain, Waves, TreePine, Building2, Castle } from 'lucide-react-native';

const categories = [
  { id: 'all', title: 'All', icon: Home },
  { id: 'mountain', title: 'Mountain', icon: Mountain },
  { id: 'beach', title: 'Beach', icon: Waves },
  { id: 'cabin', title: 'Cabin', icon: TreePine },
  { id: 'city', title: 'City', icon: Building2 },
  { id: 'castle', title: 'Castle', icon: Castle },
];

export const CategoryTabs: React.FC = () => {
  const { theme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const styles = StyleSheet.create({
    container: {
      marginVertical: 16,
    },
    scrollContainer: {
      paddingHorizontal: 4,
    },
    tabsContainer: {
      flexDirection: 'row',
      gap: 16,
    },
    tab: {
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      minWidth: 80,
    },
    tabActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    tabText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginTop: 4,
    },
    tabTextActive: {
      color: theme.background,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        <View style={styles.tabsContainer}>
          {categories.map((category) => {
            const isActive = selectedCategory === category.id;
            const IconComponent = category.icon;
            
            return (
              <TouchableOpacity
                key={category.id}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <IconComponent 
                  size={20} 
                  color={isActive ? theme.background : theme.text} 
                />
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {category.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};