import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeaderComponent } from '@/components/HeaderComponent';
import { SearchBar } from '@/components/SearchBar';
import { CategoryTabs } from '@/components/CategoryTabs';
import { PropertyCard } from '@/components/PropertyCard';
import { fetchActiveProperties, debugListings, approveTestListing } from '@/lib/admin';
import { Property } from '@/types';

export default function HomeScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Debug: Check all listings in database
      await debugListings();
      
      const data = await fetchActiveProperties();
      // Transform the data to match the Property interface from types
      const transformedData: Property[] = data.map(property => ({
        ...property,
        hostAvatar: property.hostAvatar || ''
      }));
      setProperties(transformedData);
    } catch (err) {
      console.error('Error loading properties:', err);
      setError('Failed to load properties. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveTestListing = async () => {
    try {
      // This is a test function - in a real app, you'd get the listing ID from user input
      Alert.alert(
        'Approve Test Listing',
        'This will approve the first pending listing found. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Approve',
            onPress: async () => {
              // For testing, we'll try to approve a listing
              // In a real scenario, you'd get the listing ID from the admin panel
              console.log('Attempting to approve a test listing...');
              // You would need to get the actual listing ID here
              // await approveTestListing('some-listing-id');
              Alert.alert('Info', 'Please use the admin panel to approve listings.');
    }
          }
        ]
      );
    } catch (error) {
      console.error('Error approving test listing:', error);
      Alert.alert('Error', 'Failed to approve listing');
    }
  };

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
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingBottom: 120,
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingBottom: 120,
    },
    errorText: {
      fontSize: 16,
      color: theme.text,
      textAlign: 'center',
      marginBottom: 16,
    },
    retryButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 8,
    },
    retryButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-Medium',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingBottom: 120,
    },
    emptyText: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
    },
  });

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.text} />
          <Text style={[styles.errorText, { marginTop: 16 }]}>Loading properties...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadProperties}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (properties.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No properties available at the moment.</Text>
          <Text style={[styles.emptyText, { marginTop: 8 }]}>Check back later for new listings!</Text>
          {user?.isAdmin && (
            <TouchableOpacity 
              style={[styles.retryButton, { marginTop: 16 }]} 
              onPress={handleApproveTestListing}
            >
              <Text style={styles.retryButtonText}>Debug: Approve Test Listing</Text>
            </TouchableOpacity>
          )}
        </View>
      );
    }

    return (
      <>
        <Text style={styles.sectionTitle}>Explore nearby</Text>
        <View style={styles.propertyGrid}>
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </View>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <HeaderComponent />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <SearchBar />
          <CategoryTabs />
          {renderContent()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}