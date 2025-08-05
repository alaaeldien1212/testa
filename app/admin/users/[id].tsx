import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Modal, Dimensions } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, Shield, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Clock, Ban, UserCheck, FileText, Chrome as Home, Star, DollarSign, ZoomIn, X } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  address?: string;
  city?: string;
  country?: string;
  isHost: boolean;
  isVerified: boolean;
  kycStatus: 'not_started' | 'pending' | 'verified' | 'rejected';
  joinedDate: string;
  lastActive: string;
  totalBookings: number;
  totalEarnings: number;
  totalSpent: number;
  status: 'active' | 'suspended' | 'banned';
  documents: {
    idFront?: string;
    idBack?: string;
    selfie?: string;
    idType?: string;
  };
  listings: UserListing[];
  bookingHistory: UserBooking[];
  hostingHistory: HostBooking[];
  reviews: number;
  rating: number;
}

interface UserListing {
  id: string;
  name: string;
  location: string;
  price: number;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  image: string;
  bookings: number;
  earnings: number;
  rating: number;
  reviews: number;
  createdDate: string;
}

interface UserBooking {
  id: string;
  propertyName: string;
  propertyImage: string;
  hostName: string;
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'completed' | 'cancelled' | 'upcoming';
  bookingDate: string;
}

interface HostBooking {
  id: string;
  propertyName: string;
  propertyImage: string;
  guestName: string;
  guestAvatar?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  hostEarnings: number;
  status: 'completed' | 'cancelled' | 'upcoming';
  bookingDate: string;
}

const mockUserProfile: UserProfile = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  phone: '+1 (555) 123-4567',
  avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
  address: '123 Main Street',
  city: 'San Francisco',
  country: 'United States',
  isHost: true,
  isVerified: true,
  kycStatus: 'verified',
  joinedDate: '2024-01-15',
  lastActive: '2024-03-15',
  totalBookings: 12,
  totalEarnings: 2400,
  totalSpent: 800,
  status: 'active',
  documents: {
    idFront: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
    idBack: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
    selfie: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=400',
    idType: 'Driver\'s License',
  },
  listings: [
    {
      id: '1',
      name: 'Modern Loft in Downtown',
      location: 'San Francisco, CA',
      price: 120,
      status: 'active',
      image: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=400',
      bookings: 28,
      earnings: 3360,
      rating: 4.8,
      reviews: 142,
      createdDate: '2024-01-20',
    },
    {
      id: '2',
      name: 'Cozy Beach House',
      location: 'Malibu, CA',
      price: 200,
      status: 'active',
      image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=400',
      bookings: 15,
      earnings: 3000,
      rating: 4.9,
      reviews: 89,
      createdDate: '2024-02-01',
    },
  ],
  bookingHistory: [
    {
      id: '1',
      propertyName: 'Mountain Cabin Retreat',
      propertyImage: 'https://images.pexels.com/photos/1029599/pexels-photo-1029599.jpeg?auto=compress&cs=tinysrgb&w=400',
      hostName: 'Emma Wilson',
      location: 'Aspen, CO',
      checkIn: 'Mar 15',
      checkOut: 'Mar 18',
      guests: 2,
      totalPrice: 540,
      status: 'completed',
      bookingDate: '2024-03-10',
    },
    {
      id: '2',
      propertyName: 'Urban Studio Apartment',
      propertyImage: 'https://images.pexels.com/photos/2062431/pexels-photo-2062431.jpeg?auto=compress&cs=tinysrgb&w=400',
      hostName: 'David Kim',
      location: 'New York, NY',
      checkIn: 'Apr 22',
      checkOut: 'Apr 25',
      guests: 1,
      totalPrice: 285,
      status: 'upcoming',
      bookingDate: '2024-04-15',
    },
  ],
  hostingHistory: [
    {
      id: '1',
      propertyName: 'Modern Loft in Downtown',
      propertyImage: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=400',
      guestName: 'Alice Johnson',
      guestAvatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150',
      checkIn: 'Mar 10',
      checkOut: 'Mar 13',
      guests: 2,
      totalPrice: 360,
      hostEarnings: 320,
      status: 'completed',
      bookingDate: '2024-03-05',
    },
    {
      id: '2',
      propertyName: 'Cozy Beach House',
      propertyImage: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=400',
      guestName: 'Bob Smith',
      checkIn: 'Apr 18',
      checkOut: 'Apr 21',
      guests: 4,
      totalPrice: 600,
      hostEarnings: 540,
      status: 'upcoming',
      bookingDate: '2024-04-10',
    },
  ],
  reviews: 28,
  rating: 4.8,
};

export default function AdminUserProfileScreen() {
  const { id } = useLocalSearchParams();
  const { theme } = useTheme();
  const [selectedTab, setSelectedTab] = useState<'info' | 'documents' | 'listings' | 'hosting'>('info');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const user = mockUserProfile; // In real app, fetch by id

  const tabs = [
    { id: 'info', label: 'User Info' },
    { id: 'documents', label: 'Documents' },
    { id: 'listings', label: 'Booking History' },
    { id: 'hosting', label: 'Hosting History' },
  ];

  const handleSuspendUser = () => {
    Alert.alert(
      'Suspend User',
      'Are you sure you want to suspend this user? They will not be able to access the platform.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Suspend', 
          style: 'destructive',
          onPress: () => Alert.alert('Success', 'User has been suspended.')
        }
      ]
    );
  };

  const handleVerifyUser = () => {
    Alert.alert(
      'Verify User',
      'Mark this user as verified?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Verify', 
          onPress: () => Alert.alert('Success', 'User has been verified.')
        }
      ]
    );
  };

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
          <Text style={styles.infoText}>{user.email}</Text>
        </View>
        {user.phone && (
          <View style={styles.infoRow}>
            <Phone size={20} color={theme.text} style={styles.infoIcon} />
            <Text style={styles.infoText}>{user.phone}</Text>
          </View>
        )}
        {user.address && (
          <View style={styles.infoRow}>
            <MapPin size={20} color={theme.text} style={styles.infoIcon} />
            <Text style={styles.infoText}>{user.address}, {user.city}, {user.country}</Text>
          </View>
        )}
        <View style={styles.infoRow}>
          <Calendar size={20} color={theme.text} style={styles.infoIcon} />
          <Text style={styles.infoText}>Joined {new Date(user.joinedDate).toLocaleDateString()}</Text>
        </View>
        <View style={styles.infoRow}>
          <Clock size={20} color={theme.text} style={styles.infoIcon} />
          <Text style={styles.infoText}>Last active {new Date(user.lastActive).toLocaleDateString()}</Text>
        </View>
      </View>

      {user.isHost && (
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Host Information</Text>
          <View style={styles.infoRow}>
            <Shield size={20} color={theme.text} style={styles.infoIcon} />
            <Text style={styles.infoText}>{user.listings.length} Active Listings</Text>
          </View>
          <View style={styles.infoRow}>
            <CheckCircle size={20} color={theme.text} style={styles.infoIcon} />
            <Text style={styles.infoText}>{user.reviews} Reviews ({user.rating}★)</Text>
          </View>
        </View>
      )}
    </View>
  );

  const renderDocumentsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.documentsGrid}>
        {user.documents.idFront && (
          <View style={styles.documentCard}>
            <View style={styles.documentHeader}>
              <Text style={styles.documentTitle}>ID Front ({user.documents.idType})</Text>
              {getKYCStatusIcon(user.kycStatus)}
            </View>
            <TouchableOpacity onPress={() => setSelectedImage(user.documents.idFront!)}>
              <Image source={{ uri: user.documents.idFront }} style={styles.documentImage} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.viewFullButton}
              onPress={() => setSelectedImage(user.documents.idFront!)}
            >
              <ZoomIn size={16} color={theme.text} />
              <Text style={styles.viewFullButtonText}>View Full Size</Text>
            </TouchableOpacity>
          </View>
        )}

        {user.documents.idBack && (
          <View style={styles.documentCard}>
            <View style={styles.documentHeader}>
              <Text style={styles.documentTitle}>ID Back</Text>
              {getKYCStatusIcon(user.kycStatus)}
            </View>
            <TouchableOpacity onPress={() => setSelectedImage(user.documents.idBack!)}>
              <Image source={{ uri: user.documents.idBack }} style={styles.documentImage} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.viewFullButton}
              onPress={() => setSelectedImage(user.documents.idBack!)}
            >
              <ZoomIn size={16} color={theme.text} />
              <Text style={styles.viewFullButtonText}>View Full Size</Text>
            </TouchableOpacity>
          </View>
        )}

        {user.documents.selfie && (
          <View style={styles.documentCard}>
            <View style={styles.documentHeader}>
              <Text style={styles.documentTitle}>Selfie Verification</Text>
              {getKYCStatusIcon(user.kycStatus)}
            </View>
            <TouchableOpacity onPress={() => setSelectedImage(user.documents.selfie!)}>
              <Image source={{ uri: user.documents.selfie }} style={styles.documentImage} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.viewFullButton}
              onPress={() => setSelectedImage(user.documents.selfie!)}
            >
              <ZoomIn size={16} color={theme.text} />
              <Text style={styles.viewFullButtonText}>View Full Size</Text>
            </TouchableOpacity>
          </View>
        )}

        {!user.documents.idFront && !user.documents.idBack && !user.documents.selfie && (
          <View style={styles.emptyState}>
            <FileText size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>No documents uploaded yet</Text>
          </View>
        )}
      </View>
    </View>
  );

  const renderListingsTab = () => (
    <View style={styles.tabContent}>
      {user.bookingHistory.length > 0 ? (
        user.bookingHistory.map((booking) => (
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
      {user.isHost ? (
        <>
          {/* User's Listings */}
          <Text style={styles.sectionTitle}>Property Listings ({user.listings.length})</Text>
          {user.listings.map((listing) => (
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
          <Text style={styles.sectionTitle}>Hosting History ({user.hostingHistory.length})</Text>
          {user.hostingHistory.map((hosting) => (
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
          {user.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar} />
          )}
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(user.status) }]}>
              <Text style={styles.statusText}>{user.status.toUpperCase()}</Text>
            </View>
            <View style={styles.kycBadge}>
              {getKYCStatusIcon(user.kycStatus)}
              <Text style={styles.kycText}>KYC: {user.kycStatus}</Text>
            </View>
          </View>

          <View style={styles.userStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user.totalBookings}</Text>
              <Text style={styles.statLabel}>Bookings</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>${user.totalEarnings}</Text>
              <Text style={styles.statLabel}>Earnings</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{user.reviews}</Text>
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
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={!!selectedImage}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <View style={styles.imageModal}>
          <View style={styles.modalHeader}>
            <View />
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setSelectedImage(null)}
            >
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          {selectedImage && (
            <>
              <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />
              <Text style={styles.imageTitle}>
                {selectedImage === user.documents.idFront ? `ID Front (${user.documents.idType})` :
                 selectedImage === user.documents.idBack ? 'ID Back' :
                 'Selfie Verification'}
              </Text>
            </>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}