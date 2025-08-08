import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Plus, MoveVertical as MoreVertical, Eye, CreditCard as Edit, Trash2, Star, MapPin, Calendar, DollarSign } from 'lucide-react-native';

interface HostListing {
  id: string;
  name: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  bookings: number;
  earnings: number;
  lastBooked: string;
}

const mockHostListings: HostListing[] = [
  {
    id: '1',
    name: 'Modern Loft in Downtown',
    location: 'San Francisco, CA',
    price: 120,
    rating: 4.8,
    reviews: 142,
    image: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=400',
    status: 'active',
    bookings: 28,
    earnings: 3360,
    lastBooked: '2 days ago',
  },
  {
    id: '2',
    name: 'Cozy Beach House',
    location: 'Malibu, CA',
    price: 200,
    rating: 4.9,
    reviews: 89,
    image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=400',
    status: 'active',
    bookings: 15,
    earnings: 3000,
    lastBooked: '1 week ago',
  },
  {
    id: '3',
    name: 'Mountain Cabin Retreat',
    location: 'Aspen, CO',
    price: 180,
    rating: 4.7,
    reviews: 76,
    image: 'https://images.pexels.com/photos/1029599/pexels-photo-1029599.jpeg?auto=compress&cs=tinysrgb&w=400',
    status: 'inactive',
    bookings: 12,
    earnings: 2160,
    lastBooked: '3 weeks ago',
  },
];

export default function HostListingsScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [listings, setListings] = useState<HostListing[]>(mockHostListings);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'inactive' | 'pending'>('all');

  const filterOptions = [
    { id: 'all', label: 'All Listings' },
    { id: 'active', label: 'Active' },
    { id: 'inactive', label: 'Inactive' },
    { id: 'pending', label: 'Pending' },
  ];

  const filteredListings = listings.filter(listing => {
    if (selectedFilter === 'all') return true;
    return listing.status === selectedFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'inactive': return '#6B7280';
      case 'pending': return '#F59E0B';
      case 'suspended': return '#EF4444';
      default: return theme.textSecondary;
    }
  };

  const handleCreateListing = () => {
    router.push('/become-host');
  };

  const handleViewListing = (listingId: string) => {
    router.push(`/property/${listingId}`);
  };

  const handleEditListing = (listingId: string) => {
    Alert.alert('Edit Listing', `Edit functionality for listing ${listingId} would be implemented here.`);
  };

  const handleDeleteListing = (listingId: string) => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this listing? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setListings(prev => prev.filter(listing => listing.id !== listingId));
            Alert.alert('Success', 'Listing deleted successfully.');
          }
        }
      ]
    );
  };

  const handleToggleStatus = (listingId: string) => {
    setListings(prev => prev.map(listing => 
      listing.id === listingId 
        ? { ...listing, status: listing.status === 'active' ? 'inactive' : 'active' }
        : listing
    ));
  };

  const getTotalStats = () => {
    const totalBookings = listings.reduce((sum, listing) => sum + listing.bookings, 0);
    const totalEarnings = listings.reduce((sum, listing) => sum + listing.earnings, 0);
    const activeListings = listings.filter(listing => listing.status === 'active').length;
    
    return { totalBookings, totalEarnings, activeListings };
  };

  const stats = getTotalStats();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    backButton: {
      padding: 8,
      marginRight: 16,
    },
    title: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    createButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    createButtonText: {
      color: theme.background,
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    statsContainer: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    statsTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
      textAlign: 'center',
    },
    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    statItem: {
      alignItems: 'center',
    },
    statNumber: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    filterTabs: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 24,
    },
    filterTab: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    filterTabActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    filterTabText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    filterTabTextActive: {
      color: theme.background,
    },
    listingsContainer: {
      gap: 16,
      paddingBottom: 140,
    },
    listingCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      overflow: 'hidden',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    listingHeader: {
      flexDirection: 'row',
      padding: 16,
    },
    listingImage: {
      width: 80,
      height: 80,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginRight: 16,
    },
    listingInfo: {
      flex: 1,
    },
    listingName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    locationContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    locationText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginLeft: 4,
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    ratingText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 4,
    },
    statusBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    listingActions: {
      position: 'absolute',
      top: 16,
      right: 16,
    },
    moreButton: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      padding: 8,
    },
    listingStats: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingBottom: 16,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 16,
    },
    statGroup: {
      alignItems: 'center',
    },
    statValue: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 2,
    },
    statDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    actionButtons: {
      flexDirection: 'row',
      gap: 12,
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 12,
      borderRadius: 12,
    },
    actionButtonPrimary: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    actionButtonText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 8,
    },
    actionButtonTextPrimary: {
      color: theme.background,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 64,
    },
    emptyIcon: {
      marginBottom: 16,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      marginBottom: 24,
    },
    emptyButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
    },
    emptyButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>My Listings</Text>
        </View>
        <TouchableOpacity style={styles.createButton} onPress={handleCreateListing}>
          <Plus size={16} color={theme.background} />
          <Text style={styles.createButtonText}>Create</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {listings.length > 0 && (
          <View style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Your Performance</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.activeListings}</Text>
                <Text style={styles.statLabel}>Active{'\n'}Listings</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.totalBookings}</Text>
                <Text style={styles.statLabel}>Total{'\n'}Bookings</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>${stats.totalEarnings}</Text>
                <Text style={styles.statLabel}>Total{'\n'}Earnings</Text>
              </View>
            </View>
          </View>
        )}

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterTabs}
        >
          {filterOptions.map((option) => {
            const isActive = selectedFilter === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.filterTab, isActive && styles.filterTabActive]}
                onPress={() => setSelectedFilter(option.id as any)}
              >
                <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {filteredListings.length > 0 ? (
          <View style={styles.listingsContainer}>
            {filteredListings.map((listing) => (
              <View key={listing.id} style={styles.listingCard}>
                <View style={styles.listingHeader}>
                  <Image source={{ uri: listing.image }} style={styles.listingImage} />
                  <View style={styles.listingInfo}>
                    <Text style={styles.listingName}>{listing.name}</Text>
                    <View style={styles.locationContainer}>
                      <MapPin size={12} color={theme.textSecondary} />
                      <Text style={styles.locationText}>{listing.location}</Text>
                    </View>
                    <View style={styles.ratingContainer}>
                      <Star size={12} color={theme.text} fill={theme.text} />
                      <Text style={styles.ratingText}>
                        {listing.rating} ({listing.reviews} reviews)
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(listing.status) }]}>
                      <Text style={styles.statusText}>{listing.status.toUpperCase()}</Text>
                    </View>
                  </View>
                  <View style={styles.listingActions}>
                    <TouchableOpacity 
                      style={styles.moreButton}
                      onPress={() => Alert.alert('More Options', 'Additional options menu')}
                    >
                      <MoreVertical size={16} color={theme.text} />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.listingStats}>
                  <View style={styles.statGroup}>
                    <Text style={styles.statValue}>${listing.price}</Text>
                    <Text style={styles.statDescription}>per night</Text>
                  </View>
                  <View style={styles.statGroup}>
                    <Text style={styles.statValue}>{listing.bookings}</Text>
                    <Text style={styles.statDescription}>bookings</Text>
                  </View>
                  <View style={styles.statGroup}>
                    <Text style={styles.statValue}>${listing.earnings}</Text>
                    <Text style={styles.statDescription}>earned</Text>
                  </View>
                  <View style={styles.statGroup}>
                    <Text style={styles.statValue}>{listing.lastBooked}</Text>
                    <Text style={styles.statDescription}>last booked</Text>
                  </View>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleViewListing(listing.id)}
                  >
                    <Eye size={16} color={theme.text} />
                    <Text style={styles.actionButtonText}>View</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => handleEditListing(listing.id)}
                  >
                    <Edit size={16} color={theme.text} />
                    <Text style={styles.actionButtonText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.actionButtonPrimary]}
                    onPress={() => handleToggleStatus(listing.id)}
                  >
                    <Calendar size={16} color={theme.background} />
                    <Text style={[styles.actionButtonText, styles.actionButtonTextPrimary]}>
                      {listing.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <DollarSign size={48} color={theme.textSecondary} style={styles.emptyIcon} />
            <Text style={styles.emptyText}>
              {selectedFilter === 'all' 
                ? 'No listings yet.\nStart hosting and earn money!'
                : `No ${selectedFilter} listings found.`
              }
            </Text>
            {selectedFilter === 'all' && (
              <TouchableOpacity style={styles.emptyButton} onPress={handleCreateListing}>
                <Plus size={16} color={theme.background} />
                <Text style={styles.emptyButtonText}>Create Your First Listing</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}