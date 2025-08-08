import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { Heart, Star, User } from 'lucide-react-native';
import { Property } from '@/types';
import { addToFavorites, removeFromFavorites, isListingFavorited } from '@/lib/favorites';
import { getOrCreateConversation } from '@/lib/messaging';

const { width } = Dimensions.get('window');
const cardWidth = (width - 64) / 2.5; // Show 2.5 cards with half of third visible
const cardHeight = cardWidth; // Make it square

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  useEffect(() => {
    if (user?.id) {
      checkFavoriteStatus();
    }
  }, [user?.id, property.id]);

  const checkFavoriteStatus = async () => {
    if (!user?.id) return;
    
    try {
      const favorited = await isListingFavorited(user.id, property.id);
      setIsFavorite(favorited);
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const handleFavoriteToggle = async (e: any) => {
    e.stopPropagation();
    
    if (!user?.id) {
      Alert.alert('Login Required', 'Please log in to save favorites');
      return;
    }

    if (favoriteLoading) return;
    
    setFavoriteLoading(true);
    
    try {
      if (isFavorite) {
        await removeFromFavorites(user.id, property.id);
        setIsFavorite(false);
      } else {
        await addToFavorites(user.id, property.id);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', 'Failed to update favorites. Please try again.');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleContactHost = async (e: any) => {
    e.stopPropagation();
    
    if (!user?.id) {
      Alert.alert('Login Required', 'Please log in to contact hosts');
      return;
    }

    try {
      const conversationId = await getOrCreateConversation(user.id, property.hostId);
      router.push(`/chat/${conversationId}`);
    } catch (error) {
      console.error('Error creating conversation:', error);
      Alert.alert('Error', 'Failed to start conversation. Please try again.');
    }
  };

  const handleHostPress = (e: any) => {
    e.stopPropagation();
    console.log('Navigating to host profile with ID:', property.hostId);
    router.push(`/host/${property.hostId}`);
  };

  const handlePress = () => {
    router.push(`/property/${property.id}`);
  };

  const styles = StyleSheet.create({
    container: {
      width: cardWidth,
      height: cardHeight,
      backgroundColor: theme.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
      marginRight: 12,
    },
    imageContainer: {
      position: 'relative',
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      overflow: 'hidden',
      height: cardHeight * 0.65, // 65% for image
    },
    image: {
      width: '100%',
      flex: 1,
      backgroundColor: theme.border,
    },
    favoriteButton: {
      position: 'absolute',
      top: 10,
      right: 10,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      borderRadius: 20,
      padding: 8,
    },
    content: {
      padding: 10,
      height: cardHeight * 0.35, // 35% of card height for content
      justifyContent: 'space-between',
    },
    location: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
      numberOfLines: 1,
    },
    description: {
      fontSize: 10,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 4,
      numberOfLines: 1,
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    ratingText: {
      fontSize: 10,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 4,
    },
    priceContainer: {
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    price: {
      fontSize: 12,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    priceUnit: {
      fontSize: 10,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    hostSection: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    hostAvatar: {
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: theme.border,
      marginRight: 4,
    },
    hostName: {
      fontSize: 9,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      numberOfLines: 1,
    },
  });

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: property.image }} style={styles.image} />
        <TouchableOpacity 
          style={styles.favoriteButton}
          onPress={handleFavoriteToggle}
          disabled={favoriteLoading}
        >
          <Heart 
            size={16} 
            color={isFavorite ? '#EF4444' : '#FFFFFF'} 
            fill={isFavorite ? '#EF4444' : 'transparent'}
          />
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.location}>{property.location}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {property.description}
        </Text>
        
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