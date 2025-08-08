import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { Heart, Star, User } from 'lucide-react-native';
import { Property } from '@/types';
import { addToFavorites, removeFromFavorites, isListingFavorited } from '@/lib/favorites';
import { getOrCreateConversation } from '@/lib/messaging';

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
      width: '100%',
      backgroundColor: theme.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
      marginBottom: 16,
    },
    imageContainer: {
      position: 'relative',
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      overflow: 'hidden',
    },
    image: {
      width: '100%',
      height: 200,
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
    contactButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    contactButtonText: {
      fontSize: 10,
      fontFamily: 'Inter-SemiBold',
      color: theme.background,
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
        
        <TouchableOpacity style={styles.contactButton} onPress={handleContactHost}>
          <Text style={styles.contactButtonText}>Contact</Text>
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