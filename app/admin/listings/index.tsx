import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Filter, Chrome as Home, Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, MapPin, DollarSign, User } from 'lucide-react-native';

interface HostListing {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatar?: string;
  propertyName: string;
  location: string;
  price: number;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  images: string[];
  description: string;
  amenities: string[];
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  submittedDate: string;
  reviewedDate?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

const mockListings: HostListing[] = [
  {
    id: '1',
    hostId: '1',
    hostName: 'Sarah Chen',
    hostAvatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    propertyName: 'Modern Loft in Downtown',
    location: 'San Francisco, CA',
    price: 120,
    propertyType: 'Apartment',
    bedrooms: 2,
    bathrooms: 1,
    maxGuests: 4,
    images: ['https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=400'],
    description: 'Stunning modern loft with city views, perfect for business travelers.',
    amenities: ['WiFi', 'Kitchen', 'Parking', 'Air Conditioning'],
    status: 'pending',
    submittedDate: '2024-03-15',
  },
  {
    id: '2',
    hostId: '2',
    hostName: 'Mike Johnson',
    hostAvatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150',
    propertyName: 'Cozy Beach House',
    location: 'Malibu, CA',
    price: 200,
    propertyType: 'House',
    bedrooms: 3,
    bathrooms: 2,
    maxGuests: 6,
    images: ['https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=400'],
    description: 'Charming beach house steps away from the ocean.',
    amenities: ['Ocean View', 'WiFi', 'Kitchen', 'Beach Access'],
    status: 'approved',
    submittedDate: '2024-03-10',
    reviewedDate: '2024-03-12',
    reviewedBy: 'Admin',
  },
  {
    id: '3',
    hostId: '3',
    hostName: 'Emma Wilson',
    hostAvatar: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=150',
    propertyName: 'Mountain Cabin Retreat',
    location: 'Aspen, CO',
    price: 180,
    propertyType: 'Cabin',
    bedrooms: 2,
    bathrooms: 1,
    maxGuests: 4,
    images: ['https://images.pexels.com/photos/1029599/pexels-photo-1029599.jpeg?auto=compress&cs=tinysrgb&w=400'],
    description: 'Rustic mountain cabin surrounded by nature.',
    amenities: ['Fireplace', 'Mountain View', 'Hiking Trails', 'Hot Tub'],
    status: 'pending',
    submittedDate: '2024-03-14',
  },
  {
    id: '4',
    hostId: '4',
    hostName: 'David Kim',
    propertyName: 'Urban Studio Apartment',
    location: 'New York, NY',
    price: 95,
    propertyType: 'Studio',
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    images: ['https://images.pexels.com/photos/2062431/pexels-photo-2062431.jpeg?auto=compress&cs=tinysrgb&w=400'],
    description: 'Compact and stylish studio in the heart of Manhattan.',
    amenities: ['WiFi', 'Kitchen', 'Gym Access', 'Rooftop'],
    status: 'rejected',
    submittedDate: '2024-03-08',
    reviewedDate: '2024-03-09',
    reviewedBy: 'Admin',
    rejectionReason: 'Property images do not meet quality standards',
  },
];

export default function AdminListingsScreen() {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'suspended'>('all');

  const filterOptions = [
    { id: 'all', label: 'All Listings' },
    { id: 'pending', label: 'Pending' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
    { id: 'suspended', label: 'Suspended' },
  ];

  const filteredListings = mockListings.filter(listing => {
    const matchesSearch = listing.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         listing.hostName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         listing.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedFilter === 'all') return matchesSearch;
    return matchesSearch && listing.status === selectedFilter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle size={16} color="#10B981" />;
      case 'pending': return <Clock size={16} color="#F59E0B" />;
      case 'rejected': return <AlertCircle size={16} color="#EF4444" />;
      case 'suspended': return <AlertCircle size={16} color="#EF4444" />;
      default: return <Clock size={16} color={theme.textSecondary} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'rejected': return '#EF4444';
      case 'suspended': return '#EF4444';
      default: return theme.textSecondary;
    }
  };

  const handleApproveListing = (listingId: string) => {
    Alert.alert(
      'Approve Listing',
      'Are you sure you want to approve this property listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Approve', 
          onPress: () => Alert.alert('Success', 'Property listing has been approved and is now live.')
        }
      ]
    );
  };

  const handleRejectListing = (listingId: string) => {
    Alert.alert(
      'Reject Listing',
      'Are you sure you want to reject this property listing? Please provide a reason.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reject', 
          style: 'destructive',
          onPress: () => Alert.alert('Rejected', 'Property listing has been rejected. Host will be notified.')
        }
      ]
    );
  };

  const getStats = () => {
    const total = mockListings.length;
    const pending = mockListings.filter(l => l.status === 'pending').length;
    const approved = mockListings.filter(l => l.status === 'approved').length;
    const rejected = mockListings.filter(l => l.status === 'rejected').length;
    
    return { total, pending, approved, rejected };
  };

  const stats = getStats();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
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
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 16,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
      marginLeft: 12,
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
    listingsList: {
      gap: 16,
      paddingBottom: 120,
    },
    listingCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      overflow: 'hidden',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    listingImage: {
      width: '100%',
      height: 200,
      backgroundColor: theme.border,
    },
    listingContent: {
      padding: 16,
    },
    listingHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    listingInfo: {
      flex: 1,
      marginRight: 12,
    },
    propertyName: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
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
    priceText: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 4,
    },
    hostInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    hostAvatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.border,
      marginRight: 8,
    },
    hostName: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    propertyDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    detailItem: {
      alignItems: 'center',
    },
    detailValue: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 2,
    },
    detailLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    description: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
      marginBottom: 12,
    },
    amenitiesContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 16,
    },
    amenityTag: {
      backgroundColor: theme.background,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    amenityText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    submissionInfo: {
      backgroundColor: theme.background,
      padding: 12,
      borderRadius: 8,
      marginBottom: 12,
    },
    submissionText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    rejectionReason: {
      backgroundColor: '#FEF2F2',
      padding: 12,
      borderRadius: 8,
      marginBottom: 12,
    },
    rejectionReasonText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: '#EF4444',
    },
    listingActions: {
      flexDirection: 'row',
      gap: 12,
    },
    actionButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    approveButton: {
      backgroundColor: '#10B981',
    },
    rejectButton: {
      backgroundColor: '#EF4444',
    },
    viewButton: {
      backgroundColor: theme.text,
    },
    actionButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 64,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 16,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Host Listings</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Listings Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.pending}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.approved}</Text>
              <Text style={styles.statLabel}>Approved</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.rejected}</Text>
              <Text style={styles.statLabel}>Rejected</Text>
            </View>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color={theme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search listings..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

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
          <View style={styles.listingsList}>
            {filteredListings.map((listing) => (
              <View key={listing.id} style={styles.listingCard}>
                <Image source={{ uri: listing.images[0] }} style={styles.listingImage} />
                
                <View style={styles.listingContent}>
                  <View style={styles.listingHeader}>
                    <View style={styles.listingInfo}>
                      <Text style={styles.propertyName}>{listing.propertyName}</Text>
                      <View style={styles.locationContainer}>
                        <MapPin size={12} color={theme.textSecondary} />
                        <Text style={styles.locationText}>{listing.location}</Text>
                      </View>
                      <Text style={styles.priceText}>${listing.price}/night</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(listing.status) }]}>
                      {getStatusIcon(listing.status)}
                      <Text style={styles.statusText}>{listing.status.toUpperCase()}</Text>
                    </View>
                  </View>

                  <View style={styles.hostInfo}>
                    {listing.hostAvatar ? (
                      <Image source={{ uri: listing.hostAvatar }} style={styles.hostAvatar} />
                    ) : (
                      <View style={styles.hostAvatar} />
                    )}
                    <Text style={styles.hostName}>Hosted by {listing.hostName}</Text>
                  </View>

                  <View style={styles.propertyDetails}>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailValue}>{listing.bedrooms}</Text>
                      <Text style={styles.detailLabel}>Bedrooms</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailValue}>{listing.bathrooms}</Text>
                      <Text style={styles.detailLabel}>Bathrooms</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailValue}>{listing.maxGuests}</Text>
                      <Text style={styles.detailLabel}>Max Guests</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Text style={styles.detailValue}>{listing.propertyType}</Text>
                      <Text style={styles.detailLabel}>Type</Text>
                    </View>
                  </View>

                  <Text style={styles.description} numberOfLines={2}>
                    {listing.description}
                  </Text>

                  <View style={styles.amenitiesContainer}>
                    {listing.amenities.slice(0, 4).map((amenity, index) => (
                      <View key={index} style={styles.amenityTag}>
                        <Text style={styles.amenityText}>{amenity}</Text>
                      </View>
                    ))}
                    {listing.amenities.length > 4 && (
                      <View style={styles.amenityTag}>
                        <Text style={styles.amenityText}>+{listing.amenities.length - 4} more</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.submissionInfo}>
                    <Text style={styles.submissionText}>
                      Submitted: {new Date(listing.submittedDate).toLocaleDateString()}
                      {listing.reviewedDate && ` • Reviewed: ${new Date(listing.reviewedDate).toLocaleDateString()}`}
                    </Text>
                  </View>

                  {listing.rejectionReason && (
                    <View style={styles.rejectionReason}>
                      <Text style={styles.rejectionReasonText}>
                        Rejection Reason: {listing.rejectionReason}
                      </Text>
                    </View>
                  )}

                  <View style={styles.listingActions}>
                    {listing.status === 'pending' ? (
                      <>
                        <TouchableOpacity 
                          style={[styles.actionButton, styles.approveButton]}
                          onPress={() => handleApproveListing(listing.id)}
                        >
                          <Text style={styles.actionButtonText}>Approve</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={[styles.actionButton, styles.rejectButton]}
                          onPress={() => handleRejectListing(listing.id)}
                        >
                          <Text style={styles.actionButtonText}>Reject</Text>
                        </TouchableOpacity>
                      </>
                    ) : (
                      <TouchableOpacity 
                        style={[styles.actionButton, styles.viewButton]}
                        onPress={() => router.push(`/admin/listings/${listing.id}`)}
                      >
                        <Text style={styles.actionButtonText}>View Details</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Home size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>No listings found matching your criteria</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}