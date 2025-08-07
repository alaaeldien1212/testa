import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { Heart, Star, User } from 'lucide-react-native';
import { Property } from '@/types';

const { width } = Dimensions.get('window');
const cardWidth = (width - 64) / 2;

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { theme } = useTheme();
  const [isFavorite, setIsFavorite] = useState(false);

  const handleHostPress = (e: any) => {
    e.stopPropagation();
    // Navigate to host profile - we'll use a mock host ID for now
    router.push(`/host/host-${property.id}`);
  };

  const handlePress = () => {
    router.push(`/property/${property.id}`);
  };

  const styles = StyleSheet.create({
    container: {
      width: cardWidth,
      backgroundColor: theme.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    imageContainer: {
      position: 'relative',
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      overflow: 'hidden',
    },
    image: {
      width: '100%',
      height: 140,
      backgroundColor: theme.border,
    },
    favoriteButton: {
      position: 'absolute',
      top: 12,
      right: 12,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      borderRadius: 20,
      padding: 8,
    },
    content: {
      padding: 12,
    },
    location: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    description: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 8,
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    ratingText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 4,
    },
    priceContainer: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    price: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    priceUnit: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    hostSection: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    hostAvatar: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: theme.border,
      marginRight: 6,
    },
    hostName: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
  });

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: property.image }} style={styles.image} />
        <TouchableOpacity 
          style={styles.favoriteButton}
          onPress={() => setIsFavorite(!isFavorite)}
        >
          <Heart 
            size={16} 
            color={isFavorite ? '#FF0000' : '#FFFFFF'} 
            fill={isFavorite ? '#FF0000' : 'transparent'}
          />
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.location}>{property.location}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {property.description}
        </Text>
        
        <TouchableOpacity style={styles.hostSection} onPress={handleHostPress}>
          {property.hostAvatar ? (
            <Image source={{ uri: property.hostAvatar }} style={styles.hostAvatar} />
          ) : (
            <View style={styles.hostAvatar}>
              <User size={10} color={theme.textSecondary} />
            </View>
          )}
          <Text style={styles.hostName}>by {property.hostName}</Text>
        </TouchableOpacity>
        
        <View style={styles.ratingContainer}>
          <Star size={12} color={theme.text} fill={theme.text} />
          <Text style={styles.ratingText}>
            {property.rating} ({property.reviews})
          </Text>
        </View>
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>
            ${property.price}
            <Text style={styles.priceUnit}> / night</Text>
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};