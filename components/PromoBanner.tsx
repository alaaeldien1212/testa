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
    },
    bannerContainer: {
      height: 220,
      borderRadius: 16,
      overflow: 'hidden',
      marginHorizontal: 20,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    },
    banner: {
      width: width - 40,
      height: 220,
      position: 'relative',
    },
    bannerImage: {
      width: '100%',
      height: '100%',
      backgroundColor: theme.border,
    },
    bannerOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 16,
    },
    bannerContent: {
      alignItems: 'center',
    },
    bannerTitle: {
      fontSize: 22,
      fontFamily: 'Inter-Bold',
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: 8,
    },
    bannerSubtitle: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: 16,
      opacity: 0.9,
    },
    bannerButton: {
      backgroundColor: '#FFFFFF',
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 24,
    },
    bannerButtonText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: '#000000',
    },
    pagination: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 16,
      gap: 8,
    },
    paginationDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.border,
    },
    paginationDotActive: {
      backgroundColor: theme.text,
      width: 24,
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