import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeaderComponent } from '@/components/HeaderComponent';
import { SearchBar } from '@/components/SearchBar';
import { CategoryTabs } from '@/components/CategoryTabs';
import { PropertyCard } from '@/components/PropertyCard';
import { mockProperties } from '@/data/mockData';

export default function HomeScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      router.replace('/(auth)');
    }
  }, [user]);

  if (!user) {
    return null;
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      paddingHorizontal: 24,
    },
    sectionTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginTop: 24,
      marginBottom: 16,
    },
    propertyGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 16,
      paddingBottom: 120,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <HeaderComponent />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <SearchBar />
          <CategoryTabs />
          
          <Text style={styles.sectionTitle}>Explore nearby</Text>
          <View style={styles.propertyGrid}>
            {mockProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}