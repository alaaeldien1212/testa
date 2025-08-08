import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, TextInput } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PropertyCard } from '@/components/PropertyCard';
import { fetchActiveProperties, debugListings, approveTestListing } from '@/lib/admin';
import { Property } from '@/types';
import { Search, Chrome as Home, Mountain, Waves, TreePine, Building2, Castle, MapPin, Calendar, Users } from 'lucide-react-native';

const categories = [
  { id: 'all', title: 'Homes', icon: Home },
  { id: 'experiences', title: 'Experiences', icon: Mountain },
  { id: 'services', title: 'Services', icon: Building2 },
];

const suggestedDestinations = [
  {
    id: '1',
    title: 'Nearby',
    subtitle: 'Find what\'s around you',
    icon: MapPin,
    color: '#E3F2FD',
  },
  {
    id: '2',
    title: 'San Francisco, CA',
    subtitle: 'Popular with travelers near you',
    icon: Building2,
    color: '#FFF3E0',
  },
  {
    id: '3',
    title: 'Los Angeles, CA',
    subtitle: 'Beach destinations',
    icon: Waves,
    color: '#E8F5E8',
  },
  {
    id: '4',
    title: 'New York, NY',
    subtitle: 'Urban experiences',
    icon: Building2,
    color: '#FCE4EC',
  },
  {
    id: '5',
    title: 'Miami, FL',
    subtitle: 'Coastal getaways',
    icon: Waves,
    color: '#F3E5F5',
  },
];

export default function HomeScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await debugListings();
      
      const data = await fetchActiveProperties();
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
      Alert.alert(
        'Approve Test Listing',
        'This will approve the first pending listing found. Continue?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Approve',
            onPress: async () => {
              console.log('Attempting to approve a test listing...');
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

  const handleDestinationSelect = (destination: typeof suggestedDestinations[0]) => {
    if (destination.id === '1') {
      // Handle "Nearby" - could trigger location search
      router.push('/(tabs)/search');
    } else {
      // Navigate to search with pre-filled location
      router.push('/(tabs)/search');
    }
  };

  const handleSearchPress = () => {
    setShowSearchModal(true);
  };

  if (!user) {
    return null;
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#F7F7F7',
    },
    header: {
      backgroundColor: theme.background,
      paddingHorizontal: 24,
      paddingTop: 16,
      paddingBottom: 8,
    },
    searchBar: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 32,
      paddingHorizontal: 20,
      paddingVertical: 16,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    searchText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 12,
    },
    searchPlaceholder: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginLeft: 12,
    },
    categoryTabs: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 32,
      paddingVertical: 16,
      backgroundColor: theme.background,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    categoryTab: {
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 16,
    },
    categoryTabActive: {
      borderBottomWidth: 2,
      borderBottomColor: theme.text,
    },
    categoryIcon: {
      marginBottom: 4,
    },
    categoryText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.textSecondary,
    },
    categoryTextActive: {
      color: theme.text,
    },
    content: {
      flex: 1,
    },
    searchModal: {
      backgroundColor: theme.background,
      borderRadius: 24,
      margin: 16,
      marginTop: 80,
      padding: 24,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 16,
    },
    modalTitle: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 24,
    },
    searchInput: {
      backgroundColor: '#F5F5F5',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
      marginBottom: 24,
    },
    suggestedTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 16,
    },
    destinationsList: {
      gap: 12,
      marginBottom: 24,
    },
    destinationItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
    },
    destinationIcon: {
      width: 48,
      height: 48,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 16,
    },
    destinationInfo: {
      flex: 1,
    },
    destinationTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    destinationSubtitle: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    searchActions: {
      flexDirection: 'row',
      gap: 12,
    },
    clearButton: {
      flex: 1,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    clearButtonText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    searchButton: {
      flex: 2,
      backgroundColor: '#E91E63',
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    searchButtonText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 8,
    },
    modalOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 1000,
    },
    sectionContainer: {
      paddingHorizontal: 24,
      paddingVertical: 24,
    },
    sectionTitle: {
      fontSize: 22,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    propertiesContainer: {
      paddingBottom: 120,
    },
    propertiesList: {
      paddingLeft: 24,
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
      fontFamily: 'Inter-SemiBold',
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
    dateGuestRow: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 24,
    },
    dateGuestCard: {
      flex: 1,
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    cardLabel: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    cardValue: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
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
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Explore nearby</Text>
        <View style={styles.propertiesList}>
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={{ backgroundColor: theme.background }}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.searchBar} onPress={handleSearchPress}>
            <Search size={20} color={theme.textSecondary} />
            <Text style={styles.searchPlaceholder}>Start your search</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.categoryTabs}>
          {categories.map((category) => {
            const isActive = selectedCategory === category.id;
            const IconComponent = category.icon;
            
            return (
              <TouchableOpacity
                key={category.id}
                style={[styles.categoryTab, isActive && styles.categoryTabActive]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <IconComponent 
                  size={24} 
                  color={isActive ? theme.text : theme.textSecondary}
                  style={styles.categoryIcon}
                />
                <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                  {category.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderContent()}
      </ScrollView>

      {/* Search Modal */}
      {showSearchModal && (
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.modalOverlay} 
            onPress={() => setShowSearchModal(false)}
          />
          <View style={styles.searchModal}>
            <Text style={styles.modalTitle}>Where?</Text>
            
            <TextInput
              style={styles.searchInput}
              placeholder="Search destinations"
              placeholderTextColor={theme.textSecondary}
              value={searchText}
              onChangeText={setSearchText}
              autoFocus
            />

            <Text style={styles.suggestedTitle}>Suggested destinations</Text>
            
            <View style={styles.destinationsList}>
              {suggestedDestinations.map((destination) => {
                const IconComponent = destination.icon;
                
                return (
                  <TouchableOpacity
                    key={destination.id}
                    style={styles.destinationItem}
                    onPress={() => {
                      handleDestinationSelect(destination);
                      setShowSearchModal(false);
                    }}
                  >
                    <View style={[styles.destinationIcon, { backgroundColor: destination.color }]}>
                      <IconComponent size={24} color={theme.text} />
                    </View>
                    <View style={styles.destinationInfo}>
                      <Text style={styles.destinationTitle}>{destination.title}</Text>
                      <Text style={styles.destinationSubtitle}>{destination.subtitle}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.dateGuestRow}>
              <TouchableOpacity style={styles.dateGuestCard}>
                <Text style={styles.cardLabel}>When</Text>
                <Text style={styles.cardValue}>Add dates</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dateGuestCard}>
                <Text style={styles.cardLabel}>Who</Text>
                <Text style={styles.cardValue}>Add guests</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.searchActions}>
              <TouchableOpacity 
                style={styles.clearButton}
                onPress={() => {
                  setSearchText('');
                  setShowSearchModal(false);
                }}
              >
                <Text style={styles.clearButtonText}>Clear all</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.searchButton}
                onPress={() => {
                  setShowSearchModal(false);
                  router.push('/(tabs)/search');
                }}
              >
          <View style={styles.propertiesContainer}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.propertiesList}
            >
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}