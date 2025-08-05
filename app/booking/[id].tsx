import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Calendar, MapPin, Users, MessageCircle, Phone, Download, Star } from 'lucide-react-native';
import { mockBookings } from '@/data/mockData';

export default function BookingDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { theme } = useTheme();
  
  const booking = mockBookings.find(b => b.id === id);

  if (!booking) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: theme.text }]}>Booking not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'cancelled': return '#EF4444';
      case 'completed': return '#6B7280';
      default: return theme.textSecondary;
    }
  };

  const handleContactHost = () => {
    router.push('/chat/1');
  };

  const handleCancelBooking = () => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking? This action cannot be undone.',
      [
        { text: 'Keep Booking', style: 'cancel' },
        { 
          text: 'Cancel Booking', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Booking Cancelled', 'Your booking has been cancelled successfully.');
            router.back();
          }
        }
      ]
    );
  };

  const handleDownloadReceipt = () => {
    Alert.alert('Download Receipt', 'Receipt download functionality would be implemented here.');
  };

  const handleWriteReview = () => {
    router.push(`/reviews/${booking.property.id}`);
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
    statusContainer: {
      alignItems: 'center',
      marginBottom: 32,
    },
    statusBadge: {
      paddingHorizontal: 20,
      paddingVertical: 8,
      borderRadius: 20,
      marginBottom: 8,
    },
    statusText: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: '#FFFFFF',
    },
    bookingId: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    propertySection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 24,
    },
    propertyHeader: {
      flexDirection: 'row',
      marginBottom: 16,
    },
    propertyImage: {
      width: 80,
      height: 80,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginRight: 16,
    },
    propertyInfo: {
      flex: 1,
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
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 4,
    },
    detailsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      marginBottom: 24,
    },
    detailCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
      flex: 1,
      minWidth: '45%',
    },
    detailIcon: {
      marginBottom: 8,
    },
    detailTitle: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    detailValue: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    hostSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    hostInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    hostAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.border,
      marginRight: 12,
    },
    hostDetails: {
      flex: 1,
    },
    hostName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    hostLabel: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    hostActions: {
      flexDirection: 'row',
      gap: 12,
    },
    hostActionButton: {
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
    hostActionText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 8,
    },
    priceBreakdown: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 24,
    },
    priceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    priceLabel: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    priceValue: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    totalLabel: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    totalValue: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    actionsContainer: {
      gap: 12,
      marginBottom: 32,
    },
    primaryButton: {
      backgroundColor: theme.text,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    primaryButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    secondaryButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    secondaryButtonText: {
      color: theme.text,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    cancelButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#EF4444',
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
    },
    cancelButtonText: {
      color: '#EF4444',
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    errorText: {
      fontSize: 18,
      fontFamily: 'Inter-Regular',
    },
  });

  const nights = 3; // Calculate based on check-in/out dates
  const pricePerNight = booking.property.price;
  const subtotal = nights * pricePerNight;
  const serviceFee = Math.round(subtotal * 0.1);
  const taxes = Math.round(subtotal * 0.08);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Booking Details</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statusContainer}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) }]}>
            <Text style={styles.statusText}>{booking.status.toUpperCase()}</Text>
          </View>
          <Text style={styles.bookingId}>Booking ID: {booking.id.toUpperCase()}</Text>
        </View>

        <View style={styles.propertySection}>
          <View style={styles.propertyHeader}>
            <Image source={{ uri: booking.property.image }} style={styles.propertyImage} />
            <View style={styles.propertyInfo}>
              <Text style={styles.propertyName}>{booking.property.name}</Text>
              <View style={styles.locationContainer}>
                <MapPin size={12} color={theme.textSecondary} />
                <Text style={styles.locationText}>{booking.property.location}</Text>
              </View>
              <View style={styles.ratingContainer}>
                <Star size={12} color={theme.text} fill={theme.text} />
                <Text style={styles.ratingText}>{booking.property.rating} ({booking.property.reviews})</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.detailsGrid}>
          <View style={styles.detailCard}>
            <Calendar size={20} color={theme.text} style={styles.detailIcon} />
            <Text style={styles.detailTitle}>Check-in</Text>
            <Text style={styles.detailValue}>{booking.checkIn}</Text>
          </View>
          <View style={styles.detailCard}>
            <Calendar size={20} color={theme.text} style={styles.detailIcon} />
            <Text style={styles.detailTitle}>Check-out</Text>
            <Text style={styles.detailValue}>{booking.checkOut}</Text>
          </View>
          <View style={styles.detailCard}>
            <Users size={20} color={theme.text} style={styles.detailIcon} />
            <Text style={styles.detailTitle}>Guests</Text>
            <Text style={styles.detailValue}>{booking.guests} guests</Text>
          </View>
          <View style={styles.detailCard}>
            <Calendar size={20} color={theme.text} style={styles.detailIcon} />
            <Text style={styles.detailTitle}>Nights</Text>
            <Text style={styles.detailValue}>{nights} nights</Text>
          </View>
        </View>

        <View style={styles.hostSection}>
          <Text style={styles.sectionTitle}>Your Host</Text>
          <View style={styles.hostInfo}>
            <Image source={{ uri: booking.property.hostAvatar }} style={styles.hostAvatar} />
            <View style={styles.hostDetails}>
              <Text style={styles.hostName}>{booking.property.hostName}</Text>
              <Text style={styles.hostLabel}>Superhost</Text>
            </View>
          </View>
          <View style={styles.hostActions}>
            <TouchableOpacity style={styles.hostActionButton} onPress={handleContactHost}>
              <MessageCircle size={16} color={theme.text} />
              <Text style={styles.hostActionText}>Message</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.hostActionButton}>
              <Phone size={16} color={theme.text} />
              <Text style={styles.hostActionText}>Call</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.priceBreakdown}>
          <Text style={styles.sectionTitle}>Price Breakdown</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>${pricePerNight} x {nights} nights</Text>
            <Text style={styles.priceValue}>${subtotal}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Service fee</Text>
            <Text style={styles.priceValue}>${serviceFee}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Taxes</Text>
            <Text style={styles.priceValue}>${taxes}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${booking.totalPrice}</Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          {booking.status === 'completed' && (
            <TouchableOpacity style={styles.primaryButton} onPress={handleWriteReview}>
              <Star size={16} color={theme.background} />
              <Text style={styles.primaryButtonText}>Write Review</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={styles.secondaryButton} onPress={handleDownloadReceipt}>
            <Download size={16} color={theme.text} />
            <Text style={styles.secondaryButtonText}>Download Receipt</Text>
          </TouchableOpacity>

          {(booking.status === 'confirmed' || booking.status === 'pending') && (
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelBooking}>
              <Text style={styles.cancelButtonText}>Cancel Booking</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}