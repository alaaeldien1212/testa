import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Image, StyleSheet, Dimensions, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';

const { width } = Dimensions.get('window');

interface BannerData {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  actionText: string;
  actionUrl: string;
  isActive: boolean;
  order: number;
}

export const PromoBanner: React.FC = () => {
  const { theme } = useTheme();
  const [banners, setBanners] = useState<BannerData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchBanners();
  }, []);

  useEffect(() => {
    if (banners.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => {
          const nextIndex = (prevIndex + 1) % banners.length;
          scrollViewRef.current?.scrollTo({
            x: nextIndex * width,
            animated: true,
          });
          return nextIndex;
        });
      }, 5000); // Auto-scroll every 5 seconds

      return () => clearInterval(interval);
    }
  }, [banners.length]);

  const fetchBanners = async () => {
    try {
      // Fetch banners from Supabase
      const { data, error } = await supabase
        .from('advertising_banners')
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (error) {
        console.error('Error fetching banners:', error);
        throw error;
      }

      const fetchedBanners: BannerData[] = (data || []).map(banner => ({
        id: banner.id,
        title: banner.title,
        subtitle: banner.subtitle,
        imageUrl: banner.image_url,
        actionText: banner.action_text,
        actionUrl: banner.action_url,
        isActive: banner.is_active,
        order: banner.order_index,
      }));

      setBanners(fetchedBanners);
    } catch (error) {
      console.error('Error fetching banners:', error);
      // Set default banners on error
      setBanners([{
        id: '1',
        title: 'Welcome to Stay Hub',
        subtitle: 'Find your perfect stay',
        imageUrl: 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
        actionText: 'Explore',
        actionUrl: '/search',
        isActive: true,
        order: 1,
      }]);
    }
  };

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    setCurrentIndex(index);
  };

  const styles = StyleSheet.create({
    container: {
      marginTop: 24,
      marginBottom: 24,
      paddingHorizontal: 24,
    },
    bannerContainer: {
      height: 240,
      borderRadius: 20,
      overflow: 'hidden',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 12,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    banner: {
      width: width - 48,
      height: 240,
      position: 'relative',
    },
    bannerImage: {
      width: '100%',
      height: '100%',
      backgroundColor: theme.border,
      borderRadius: 20,
    },
    bannerOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0.3) 100%)',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      borderRadius: 20,
    },
    bannerContent: {
      alignItems: 'center',
      maxWidth: '90%',
    },
    bannerTitle: {
      fontSize: 26,
      fontFamily: 'Inter-Bold',
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: 12,
      textShadowColor: 'rgba(0, 0, 0, 0.8)',
      textShadowOffset: { width: 0, height: 2 },
      textShadowRadius: 4,
      letterSpacing: 0.5,
    },
    bannerSubtitle: {
      fontSize: 18,
      fontFamily: 'Inter-Regular',
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: 20,
      opacity: 0.95,
      textShadowColor: 'rgba(0, 0, 0, 0.6)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 2,
      lineHeight: 24,
    },
    bannerButton: {
      backgroundColor: '#FFFFFF',
      paddingHorizontal: 28,
      paddingVertical: 14,
      borderRadius: 28,
      shadowColor: 'rgba(0, 0, 0, 0.3)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    bannerButtonText: {
      fontSize: 17,
      fontFamily: 'Inter-SemiBold',
      color: '#000000',
      letterSpacing: 0.3,
    },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 20,
      gap: 8,
    },
    paginationDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.textSecondary,
      opacity: 0.4,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 2,
    },
    paginationDotActive: {
      backgroundColor: theme.text,
      width: 28,
      opacity: 1,
      shadowColor: theme.text,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.4,
      shadowRadius: 6,
      elevation: 4,
    },
  });

  if (banners.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.bannerContainer}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {banners.map((banner) => (
            <TouchableOpacity key={banner.id} style={styles.banner}>
              <Image source={{ uri: banner.imageUrl }} style={styles.bannerImage} />
              <View style={styles.bannerOverlay}>
                <View style={styles.bannerContent}>
                  <Text style={styles.bannerTitle}>{banner.title}</Text>
                  <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
                  <TouchableOpacity style={styles.bannerButton}>
                    <Text style={styles.bannerButtonText}>{banner.actionText}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {banners.length > 1 && (
        <View style={styles.pagination}>
          {banners.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === currentIndex && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};