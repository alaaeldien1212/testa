import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Filter, Chrome as Home, Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, MapPin, DollarSign, User } from 'lucide-react-native';
import { fetchAdminListings, approveListing, rejectListing, suspendListing, createTestListing, AdminListing, createListing } from '@/lib/admin';

export default function AdminListingsScreen() {
  const { theme } = useTheme();
  const { user: adminUser } = useAuth();
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Admin listings page: Starting to fetch listings...');
      const data = await fetchAdminListings();
      console.log('Admin listings page: Received data:', data);
      setListings(data);
    } catch (err) {
      console.error('Error fetching listings:', err);
      setError('Failed to load listings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveListing = async (listingId: string) => {
    if (!adminUser?.id) {
      Alert.alert('Error', 'You must be logged in to approve listings');
      return;
    }

    Alert.alert(
      'Approve Listing',
      'Are you sure you want to approve this listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Approve', 
          onPress: async () => {
            try {
              await approveListing(listingId, adminUser.id);
              Alert.alert('Success', 'Listing has been approved.');
              fetchListings(); // Refresh the listings
            } catch (error) {
              Alert.alert('Error', 'Failed to approve listing. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleRejectListing = async (listingId: string) => {
    if (!adminUser?.id) {
      Alert.alert('Error', 'You must be logged in to reject listings');
      return;
    }

    Alert.prompt(
      'Reject Listing',
      'Please provide a reason for rejection:',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reject', 
          onPress: async (reason) => {
            if (reason) {
              try {
                await rejectListing(listingId, adminUser.id, reason);
                Alert.alert('Success', 'Listing has been rejected.');
                fetchListings(); // Refresh the listings
              } catch (error) {
                Alert.alert('Error', 'Failed to reject listing. Please try again.');
              }
            }
          }
        }
      ],
      'plain-text'
    );
  };

  const handleSuspendListing = async (listingId: string) => {
    if (!adminUser?.id) {
      Alert.alert('Error', 'You must be logged in to suspend listings');
      return;
    }

    Alert.alert(
      'Suspend Listing',
      'Are you sure you want to suspend this listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Suspend', 
          style: 'destructive',
          onPress: async () => {
            try {
              await suspendListing(listingId, adminUser.id);
              Alert.alert('Success', 'Listing has been suspended.');
              fetchListings(); // Refresh the listings
            } catch (error) {
              Alert.alert('Error', 'Failed to suspend listing. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleCreateTestListing = async () => {
    if (!adminUser?.id) {
      Alert.alert('Error', 'You must be logged in to create test listings');
      return;
    }

    Alert.alert(
      'Create Test Listing',
      'This will create a test listing for debugging purposes. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Create', 
          onPress: async () => {
            try {
              await createTestListing(adminUser.id);
              Alert.alert('Success', 'Test listing created successfully.');
              fetchListings(); // Refresh the listings
            } catch (error) {
              Alert.alert('Error', 'Failed to create test listing. Please try again.');
            }
          }
        }
      ]
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
      case 'active':
        return <CheckCircle size={16} color="#10B981" />;
      case 'pending':
        return <Clock size={16} color="#F59E0B" />;
      case 'rejected':
      case 'suspended':
      case 'inactive':
        return <AlertCircle size={16} color="#EF4444" />;
      default:
        return <Clock size={16} color="#6B7280" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'active':
        return '#10B981';
      case 'pending':
        return '#F59E0B';
      case 'rejected':
      case 'suspended':
      case 'inactive':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  const getStats = () => {
    const total = listings.length;
    const pending = listings.filter(l => l.status === 'pending').length;
    const approved = listings.filter(l => l.status === 'approved' || l.status === 'active').length;
    const rejected = listings.filter(l => l.status === 'rejected' || l.status === 'suspended' || l.status === 'inactive').length;
    
    return { total, pending, approved, rejected };
  };

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         listing.hostName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         listing.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || listing.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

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
    testButton: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.text,
      borderWidth: 1,
      borderColor: theme.text,
    },
    testButtonText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.background,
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

  if (loading && !listings.length) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Host Listings</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.text} />
          {error && <Text style={{ color: 'red', marginTop: 10 }}>{error}</Text>}
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Host Listings</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: 'red', textAlign: 'center', padding: 20 }}>{error}</Text>
          <TouchableOpacity onPress={fetchListings} style={{ marginTop: 20, padding: 10, backgroundColor: theme.text, borderRadius: 8 }}>
            <Text style={{ color: theme.background, fontSize: 16, fontFamily: 'Inter-SemiBold' }}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Host Listings</Text>
        <TouchableOpacity 
          style={styles.testButton} 
          onPress={handleCreateTestListing}
        >
          <Text style={styles.testButtonText}>Test</Text>
        </TouchableOpacity>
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
          {['all', 'pending', 'approved', 'rejected', 'suspended'].map((option) => {
            const isActive = statusFilter === option;
            return (
              <TouchableOpacity
                key={option}
                style={[styles.filterTab, isActive && styles.filterTabActive]}
                onPress={() => setStatusFilter(option)}
              >
                <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
                  {option.toUpperCase()}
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
                        onPress={() => router.push(`/admin/listings/${listing.id}` as any)}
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