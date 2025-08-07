import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Modal, Dimensions, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, Shield, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Clock, Ban, UserCheck, FileText, Chrome as Home, Star, DollarSign, ZoomIn, X } from 'lucide-react-native';
import { fetchUserProfile, verifyUser, suspendUser, banUser, UserProfile, UserListing, UserBooking, HostBooking } from '@/lib/admin';
import { useAuth } from '@/context/AuthContext';

const { width, height } = Dimensions.get('window');

export default function AdminUserProfileScreen() {
  const { theme } = useTheme();
  const { user: adminUser } = useAuth();
  const { id: userId } = useLocalSearchParams();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'info' | 'documents' | 'listings' | 'hosting'>('info');
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>('');

  // Fetch user profile on component mount
  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const profile = await fetchUserProfile(userId as string);
      setUserProfile(profile);
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setError('Failed to load user profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSuspendUser = () => {
    if (!adminUser?.id) {
      Alert.alert('Error', 'You must be logged in to suspend users');
      return;
    }

    Alert.alert(
      'Suspend User',
      'Are you sure you want to suspend this user? They will not be able to access the platform.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Suspend', 
          style: 'destructive',
          onPress: async () => {
            try {
              await suspendUser(userId as string, 'Admin suspension');
              Alert.alert('Success', 'User has been suspended.');
              fetchProfile(); // Refresh the profile
            } catch (error) {
              Alert.alert('Error', 'Failed to suspend user. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleVerifyUser = () => {
    if (!adminUser?.id) {
      Alert.alert('Error', 'You must be logged in to verify users');
      return;
    }

    Alert.alert(
      'Verify User',
      'Are you sure you want to verify this user? This will approve their KYC and mark them as verified.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Verify', 
          onPress: async () => {
            try {
              await verifyUser(userId as string, adminUser.id);
              Alert.alert('Success', 'User has been verified successfully.');
              fetchProfile(); // Refresh the profile
            } catch (error) {
              Alert.alert('Error', 'Failed to verify user. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleBanUser = () => {
    if (!adminUser?.id) {
      Alert.alert('Error', 'You must be logged in to ban users');
      return;
    }

    Alert.alert(
      'Ban User',
      'Are you sure you want to ban this user? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Ban', 
          style: 'destructive',
          onPress: async () => {
            try {
              await banUser(userId as string, 'Admin ban');
              Alert.alert('Success', 'User has been banned.');
              fetchProfile(); // Refresh the profile
            } catch (error) {
              Alert.alert('Error', 'Failed to ban user. Please try again.');
            }
          }
        }
      ]
    );
  };

  const tabs = [
    { id: 'info', label: 'User Info' },
    { id: 'documents', label: 'Documents' },
    { id: 'listings', label: 'Booking History' },
    { id: 'hosting', label: 'Hosting History' },
  ];

  const getKYCStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle size={20} color="#10B981" />;
      case 'pending': return <Clock size={20} color="#F59E0B" />;
      case 'rejected': return <AlertCircle size={20} color="#EF4444" />;
      default: return <AlertCircle size={20} color={theme.textSecondary} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'suspended': return '#F59E0B';
      case 'banned': return '#EF4444';
      default: return theme.textSecondary;
    }
  };

  const getListingStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'inactive': return '#6B7280';
      case 'pending': return '#F59E0B';
      case 'suspended': return '#EF4444';
      default: return theme.textSecondary;
    }
  };

  const getBookingStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'upcoming': return '#F59E0B';
      case 'cancelled': return '#EF4444';
      default: return theme.textSecondary;
    }
  };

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
    userHeader: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
      alignItems: 'center',
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.border,
      marginBottom: 16,
    },
    userName: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    userEmail: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 12,
    },
    statusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
    },
    statusBadge: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
    },
    statusText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    kycBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
    },
    kycText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 6,
    },
    userStats: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      width: '100%',
    },
    statItem: {
      alignItems: 'center',
    },
    statValue: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    tabsContainer: {
      flexDirection: 'row',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 4,
      marginBottom: 24,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 8,
    },
    tabActive: {
      backgroundColor: theme.text,
    },
    tabText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      textAlign: 'center',
    },
    tabTextActive: {
      color: theme.background,
    },
    tabContent: {
      marginBottom: 24,
    },
    infoSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    infoIcon: {
      marginRight: 12,
    },
    infoText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    documentsGrid: {
      gap: 16,
    },
    documentCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
    },
    documentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    documentTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    documentImage: {
      width: '100%',
      height: 200,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginBottom: 12,
    },
    viewFullButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 8,
      borderRadius: 8,
    },
    viewFullButtonText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 8,
    },
    listingCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    listingHeader: {
      flexDirection: 'row',
      marginBottom: 12,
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
    locationText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 8,
    },
    listingStatusBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    listingStatusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    listingStats: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    listingStatItem: {
      alignItems: 'center',
    },
    listingStatValue: {
      fontSize: 14,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 2,
    },
    listingStatLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    bookingCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    bookingHeader: {
      flexDirection: 'row',
      marginBottom: 12,
    },
    bookingImage: {
      width: 60,
      height: 60,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginRight: 12,
    },
    bookingInfo: {
      flex: 1,
    },
    bookingPropertyName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    bookingHost: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 4,
    },
    bookingStatusBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    bookingStatusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    bookingDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    bookingDetailItem: {
      alignItems: 'center',
    },
    bookingDetailValue: {
      fontSize: 14,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 2,
    },
    bookingDetailLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    hostingCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    hostingHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    hostingImage: {
      width: 60,
      height: 60,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginRight: 12,
    },
    guestInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    guestAvatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.border,
      marginRight: 8,
    },
    guestDetails: {
      flex: 1,
    },
    guestName: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    propertyName: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    hostingStatusBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    hostingStatusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    hostingDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    hostingDetailItem: {
      alignItems: 'center',
    },
    hostingDetailValue: {
      fontSize: 14,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 2,
    },
    hostingDetailLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    adminActions: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 32,
    },
    adminActionsGrid: {
      flexDirection: 'row',
      gap: 12,
    },
    adminActionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
    },
    verifyButton: {
      backgroundColor: '#10B981',
      borderColor: '#10B981',
    },
    suspendButton: {
      backgroundColor: 'transparent',
      borderColor: '#EF4444',
    },
    adminActionText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    verifyButtonText: {
      color: '#FFFFFF',
    },
    suspendButtonText: {
      color: '#EF4444',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    imageModal: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalHeader: {
      position: 'absolute',
      top: 60,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      zIndex: 10,
    },
    modalCloseButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: 20,
      padding: 12,
    },
    fullImage: {
      width: width - 40,
      height: height * 0.7,
      borderRadius: 12,
    },
    imageTitle: {
      position: 'absolute',
      bottom: 100,
      left: 0,
      right: 0,
      textAlign: 'center',
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: '#FFFFFF',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      paddingVertical: 12,
      marginHorizontal: 20,
      borderRadius: 8,
    },
  });

  const renderInfoTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.infoRow}>
          <Mail size={20} color={theme.text} style={styles.infoIcon} />
          <Text style={styles.infoText}>{userProfile?.email}</Text>
        </View>
        {userProfile?.phone && (
          <View style={styles.infoRow}>
            <Phone size={20} color={theme.text} style={styles.infoIcon} />
            <Text style={styles.infoText}>{userProfile.phone}</Text>
          </View>
        )}
        {userProfile?.address && (
          <View style={styles.infoRow}>
            <MapPin size={20} color={theme.text} style={styles.infoIcon} />
            <Text style={styles.infoText}>{userProfile.address}, {userProfile.city}, {userProfile.country}</Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Calendar size={20} color={theme.text} style={styles.infoIcon} />
          <Text style={styles.infoText}>Joined {new Date(userProfile?.joinedDate || '').toLocaleDateString()}</Text>
        </View>
        <View style={styles.infoRow}>
          <Clock size={20} color={theme.text} style={styles.infoIcon} />
          <Text style={styles.infoText}>Last active {new Date(userProfile?.lastActive || '').toLocaleDateString()}</Text>
        </View>
      </View>

      {userProfile?.isHost && (
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Host Information</Text>
          <View style={styles.infoRow}>
            <Shield size={20} color={theme.text} style={styles.infoIcon} />
            <Text style={styles.infoText}>{userProfile.listings.length} Active Listings</Text>
          </View>
          <View style={styles.infoRow}>
            <CheckCircle size={20} color={theme.text} style={styles.infoIcon} />
            <Text style={styles.infoText}>{userProfile.reviews} Reviews ({userProfile.rating}★)</Text>
          </View>
        </View>
      )}
    </View>
  );

  const renderDocumentsTab = () => {
    if (!userProfile) return null;
    
    console.log('Rendering documents tab for user profile:', userProfile);
    console.log('User documents:', userProfile.documents);
    
    // Check if documents exist and have valid URLs
    const hasIdFront = userProfile.documents?.idFront && userProfile.documents.idFront !== '';
    const hasIdBack = userProfile.documents?.idBack && userProfile.documents.idBack !== '';
    const hasSelfie = userProfile.documents?.selfie && userProfile.documents.selfie !== '';
    
    console.log('Document availability:', { hasIdFront, hasIdBack, hasSelfie });
    console.log('Document URLs:', {
      idFront: userProfile.documents?.idFront,
      idBack: userProfile.documents?.idBack,
      selfie: userProfile.documents?.selfie
    });
    
    return (
      <View style={styles.tabContent}>
        <View style={styles.documentsGrid}>
          {hasIdFront && (
            <View style={styles.documentCard}>
              <View style={styles.documentHeader}>
                <Text style={styles.documentTitle}>ID Front ({userProfile.documents.idType || 'Unknown'})</Text>
                {getKYCStatusIcon(userProfile.kycStatus)}
              </View>
              <TouchableOpacity onPress={() => setSelectedImage(userProfile.documents.idFront!)}>
                <Image 
                  source={{ uri: userProfile.documents.idFront }} 
                  style={styles.documentImage}
                  resizeMode="contain"
                  onError={(error) => console.log('Image loading error for ID Front:', error)}
                  onLoad={() => console.log('Image loaded successfully for ID Front')}
                />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.viewFullButton}
                onPress={() => setSelectedImage(userProfile.documents.idFront!)}
              >
                <ZoomIn size={16} color={theme.text} />
                <Text style={styles.viewFullButtonText}>View Full Size</Text>
              </TouchableOpacity>
            </View>
          )}

          {hasIdBack && (
            <View style={styles.documentCard}>
              <View style={styles.documentHeader}>
                <Text style={styles.documentTitle}>ID Back</Text>
                {getKYCStatusIcon(userProfile.kycStatus)}
              </View>
              <TouchableOpacity onPress={() => setSelectedImage(userProfile.documents.idBack!)}>
                <Image 
                  source={{ uri: userProfile.documents.idBack }} 
                  style={styles.documentImage}
                  resizeMode="contain"
                  onError={(error) => console.log('Image loading error for ID Back:', error)}
                  onLoad={() => console.log('Image loaded successfully for ID Back')}
                />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.viewFullButton}
                onPress={() => setSelectedImage(userProfile.documents.idBack!)}
              >
                <ZoomIn size={16} color={theme.text} />
                <Text style={styles.viewFullButtonText}>View Full Size</Text>
              </TouchableOpacity>
            </View>
          )}

          {hasSelfie && (
            <View style={styles.documentCard}>
              <View style={styles.documentHeader}>
                <Text style={styles.documentTitle}>Selfie Verification</Text>
                {getKYCStatusIcon(userProfile.kycStatus)}
              </View>
              <TouchableOpacity onPress={() => setSelectedImage(userProfile.documents.selfie!)}>
                <Image 
                  source={{ uri: userProfile.documents.selfie }} 
                  style={styles.documentImage}
                  resizeMode="contain"
                  onError={(error) => console.log('Image loading error for Selfie:', error)}
                  onLoad={() => console.log('Image loaded successfully for Selfie')}
                />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.viewFullButton}
                onPress={() => setSelectedImage(userProfile.documents.selfie!)}
              >
                <ZoomIn size={16} color={theme.text} />
                <Text style={styles.viewFullButtonText}>View Full Size</Text>
              </TouchableOpacity>
            </View>
          )}

          {!hasIdFront && !hasIdBack && !hasSelfie && (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
              <FileText size={48} color={theme.textSecondary} />
              <Text style={{ color: theme.text, fontSize: 16, textAlign: 'center', marginTop: 10 }}>
                No documents uploaded yet
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderListingsTab = () => (
    <View style={styles.tabContent}>
      {userProfile?.bookingHistory && userProfile.bookingHistory.length > 0 ? (
        userProfile.bookingHistory.map((booking: UserBooking) => (
          <View key={booking.id} style={styles.bookingCard}>
            <View style={styles.bookingHeader}>
              <Image source={{ uri: booking.propertyImage }} style={styles.bookingImage} />
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingPropertyName}>{booking.propertyName}</Text>
                <Text style={styles.bookingHost}>Hosted by {booking.hostName}</Text>
                <Text style={styles.locationText}>{booking.location}</Text>
                <View style={[styles.bookingStatusBadge, { backgroundColor: getBookingStatusColor(booking.status) }]}>
                  <Text style={styles.bookingStatusText}>{booking.status.toUpperCase()}</Text>
                </View>
              </View>
            </View>
            <View style={styles.bookingDetails}>
              <View style={styles.bookingDetailItem}>
                <Text style={styles.bookingDetailValue}>{booking.checkIn} - {booking.checkOut}</Text>
                <Text style={styles.bookingDetailLabel}>Dates</Text>
              </View>
              <View style={styles.bookingDetailItem}>
                <Text style={styles.bookingDetailValue}>{booking.guests}</Text>
                <Text style={styles.bookingDetailLabel}>Guests</Text>
              </View>
              <View style={styles.bookingDetailItem}>
                <Text style={styles.bookingDetailValue}>${booking.totalPrice}</Text>
                <Text style={styles.bookingDetailLabel}>Total</Text>
              </View>
            </View>
          </View>
        ))
      ) : (
        <View style={styles.emptyState}>
          <Calendar size={48} color={theme.textSecondary} />
          <Text style={styles.emptyText}>No booking history found</Text>
        </View>
      )}
    </View>
  );

  const renderHostingTab = () => (
    <View style={styles.tabContent}>
      {userProfile?.isHost ? (
        <>
          {/* User's Listings */}
          <Text style={styles.sectionTitle}>Property Listings ({userProfile.listings.length})</Text>
          {userProfile.listings.map((listing: UserListing) => (
            <View key={listing.id} style={styles.listingCard}>
              <View style={styles.listingHeader}>
                <Image source={{ uri: listing.image }} style={styles.listingImage} />
                <View style={styles.listingInfo}>
                  <Text style={styles.listingName}>{listing.name}</Text>
                  <Text style={styles.locationText}>{listing.location}</Text>
                  <View style={[styles.listingStatusBadge, { backgroundColor: getListingStatusColor(listing.status) }]}>
                    <Text style={styles.listingStatusText}>{listing.status.toUpperCase()}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.listingStats}>
                <View style={styles.listingStatItem}>
                  <Text style={styles.listingStatValue}>${listing.price}</Text>
                  <Text style={styles.listingStatLabel}>per night</Text>
                </View>
                <View style={styles.listingStatItem}>
                  <Text style={styles.listingStatValue}>{listing.bookings}</Text>
                  <Text style={styles.listingStatLabel}>bookings</Text>
                </View>
                <View style={styles.listingStatItem}>
                  <Text style={styles.listingStatValue}>${listing.earnings}</Text>
                  <Text style={styles.listingStatLabel}>earned</Text>
                </View>
                <View style={styles.listingStatItem}>
                  <Text style={styles.listingStatValue}>{listing.rating}★</Text>
                  <Text style={styles.listingStatLabel}>{listing.reviews} reviews</Text>
                </View>
              </View>
            </View>
          ))}

          {/* Hosting History */}
          <Text style={styles.sectionTitle}>Hosting History ({userProfile.hostingHistory.length})</Text>
          {userProfile.hostingHistory.map((hosting: HostBooking) => (
            <View key={hosting.id} style={styles.hostingCard}>
              <View style={styles.hostingHeader}>
                <Image source={{ uri: hosting.propertyImage }} style={styles.hostingImage} />
                <View style={styles.guestInfo}>
                  {hosting.guestAvatar ? (
                    <Image source={{ uri: hosting.guestAvatar }} style={styles.guestAvatar} />
                  ) : (
                    <View style={styles.guestAvatar} />
                  )}
                  <View style={styles.guestDetails}>
                    <Text style={styles.guestName}>{hosting.guestName}</Text>
                    <Text style={styles.propertyName}>{hosting.propertyName}</Text>
                  </View>
                </View>
                <View style={[styles.hostingStatusBadge, { backgroundColor: getBookingStatusColor(hosting.status) }]}>
                  <Text style={styles.hostingStatusText}>{hosting.status.toUpperCase()}</Text>
                </View>
              </View>
              <View style={styles.hostingDetails}>
                <View style={styles.hostingDetailItem}>
                  <Text style={styles.hostingDetailValue}>{hosting.checkIn} - {hosting.checkOut}</Text>
                  <Text style={styles.hostingDetailLabel}>Dates</Text>
                </View>
                <View style={styles.hostingDetailItem}>
                  <Text style={styles.hostingDetailValue}>{hosting.guests}</Text>
                  <Text style={styles.hostingDetailLabel}>Guests</Text>
                </View>
                <View style={styles.hostingDetailItem}>
                  <Text style={styles.hostingDetailValue}>${hosting.hostEarnings}</Text>
                  <Text style={styles.hostingDetailLabel}>Earned</Text>
                </View>
              </View>
            </View>
          ))}
        </>
      ) : (
        <View style={styles.emptyState}>
          <Home size={48} color={theme.textSecondary} />
          <Text style={styles.emptyText}>User is not a host</Text>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>User Profile</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
          <ActivityIndicator size="large" color={theme.text} />
          <Text style={{ fontSize: 16, fontFamily: 'Inter-Regular', color: theme.textSecondary, marginTop: 16, textAlign: 'center' }}>
            Loading user profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !userProfile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>User Profile</Text>
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
          <AlertCircle size={48} color={theme.textSecondary} />
          <Text style={{ fontSize: 16, fontFamily: 'Inter-Regular', color: theme.textSecondary, marginTop: 16, textAlign: 'center' }}>
            {error || 'Failed to load user profile'}
          </Text>
          <TouchableOpacity 
            style={{ backgroundColor: theme.text, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, marginTop: 16 }}
            onPress={fetchProfile}
          >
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
        <Text style={styles.title}>User Profile</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.userHeader}>
          {userProfile.avatar ? (
            <Image source={{ uri: userProfile.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar} />
          )}
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.userName}>{userProfile.name}</Text>
            <Text style={styles.userEmail}>{userProfile.email}</Text>
          </View>
          
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(userProfile.status) }]}>
              <Text style={styles.statusText}>{userProfile.status.toUpperCase()}</Text>
            </View>
            <View style={styles.kycBadge}>
              {getKYCStatusIcon(userProfile.kycStatus)}
              <Text style={styles.kycText}>KYC: {userProfile.kycStatus}</Text>
            </View>
          </View>

          <View style={styles.userStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{userProfile.totalBookings}</Text>
              <Text style={styles.statLabel}>Bookings</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>${userProfile.totalEarnings}</Text>
              <Text style={styles.statLabel}>Earnings</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{userProfile.reviews}</Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </View>
          </View>
        </View>

        <View style={styles.tabsContainer}>
          {tabs.map((tab) => {
            const isActive = selectedTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setSelectedTab(tab.id as any)}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedTab === 'info' && renderInfoTab()}
        {selectedTab === 'documents' && renderDocumentsTab()}
        {selectedTab === 'listings' && renderListingsTab()}
        {selectedTab === 'hosting' && renderHostingTab()}

        <View style={styles.adminActions}>
          <Text style={styles.sectionTitle}>Admin Actions</Text>
          <View style={styles.adminActionsGrid}>
            <TouchableOpacity 
              style={[styles.adminActionButton, styles.verifyButton]}
              onPress={handleVerifyUser}
            >
              <UserCheck size={16} color="#FFFFFF" />
              <Text style={[styles.adminActionText, styles.verifyButtonText]}>Verify User</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.adminActionButton, styles.suspendButton]}
              onPress={handleSuspendUser}
            >
              <Ban size={16} color="#EF4444" />
              <Text style={[styles.adminActionText, styles.suspendButtonText]}>Suspend</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.adminActionButton, { backgroundColor: '#DC2626', borderColor: '#DC2626' }]}
              onPress={handleBanUser}
            >
              <Ban size={16} color="#FFFFFF" />
              <Text style={[styles.adminActionText, { color: '#FFFFFF' }]}>Ban User</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={!!selectedImage}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedImage('')}
      >
        <View style={styles.imageModal}>
          <View style={styles.modalHeader}>
            <View />
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setSelectedImage('')}
            >
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          {selectedImage && (
            <>
              <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />
              <Text style={styles.imageTitle}>
                {selectedImage === userProfile.documents.idFront ? `ID Front (${userProfile.documents.idType})` :
                 selectedImage === userProfile.documents.idBack ? 'ID Back' :
                 'Selfie Verification'}
              </Text>
            </>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}