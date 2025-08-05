import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { Calendar, MapPin, MoveVertical as MoreVertical, MessageCircle, Phone } from 'lucide-react-native';
import { Booking } from '@/types';

interface BookingCardProps {
  booking: Booking;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking }) => {
  const { theme } = useTheme();

  const handleViewProperty = () => {
    router.push(`/booking/${booking.id}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'cancelled': return '#EF4444';
      default: return theme.textSecondary;
    }
  };

  const handleContactHost = () => {
    router.push('/chat/1');
  };

  const handleMoreOptions = () => {
    Alert.alert('Booking Options', 'View details, modify, or cancel booking');
  };

  const styles = StyleSheet.create({
    container: {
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
    touchable: {
      borderRadius: 16,
      overflow: 'hidden',
    },
    header: {
      flexDirection: 'row',
      padding: 16,
    },
    image: {
      width: 80,
      height: 80,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginRight: 16,
    },
    content: {
      flex: 1,
      justifyContent: 'space-between',
    },
    propertyName: {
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
    statusBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
      marginBottom: 8,
    },
    statusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    dateContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    dateText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginLeft: 4,
    },
    totalPrice: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    actionButton: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      padding: 8,
    },
    moreButton: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      padding: 8,
    },
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.touchable} onPress={handleViewProperty}>
      <View style={styles.header}>
        <Image source={{ uri: booking.property.image }} style={styles.image} />
        <View style={styles.content}>
          <Text style={styles.propertyName}>{booking.property.name}</Text>
          <View style={styles.locationContainer}>
            <MapPin size={12} color={theme.textSecondary} />
            <Text style={styles.locationText}>{booking.property.location}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) }]}>
            <Text style={styles.statusText}>{booking.status.toUpperCase()}</Text>
          </View>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionButton} onPress={handleContactHost}>
              <MessageCircle size={16} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      </TouchableOpacity>
      
      <View style={styles.footer}>
        <View style={styles.dateContainer}>
          <Calendar size={16} color={theme.textSecondary} />
          <Text style={styles.dateText}>
            {booking.checkIn} - {booking.checkOut}
          </Text>
        </View>
        <View style={styles.actions}>
          <Text style={styles.totalPrice}>${booking.totalPrice}</Text>
          <TouchableOpacity style={styles.moreButton} onPress={handleMoreOptions}>
            <MoreVertical size={16} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};