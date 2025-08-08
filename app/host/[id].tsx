import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Star, MapPin, Calendar, Shield, Bell, BellOff, MessageCircle, Chrome as Home, User, Heart, Users } from 'lucide-react-native';
import { PropertyCard } from '@/components/PropertyCard';
import { supabase } from '@/lib/supabase';

interface HostProfile {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  is_verified: boolean;
  created_at: string;
  city?: string;
  country?: string;
}

interface HostListing {
  id: string;
  title: string;
  description: string;
  location: string;
  price_per_night: number;
  images: string[];
  amenities: string[];
  property_type: string;
  bedrooms: number;
  bathrooms: number;
  max_guests: number;
  rating: number;
  review_count: number;
  status: string;
  created_at: string;
}

export default function HostProfileScreen() {
  const { id: hostId } = useLocalSearchParams();
  const { theme } = useTheme();
  const { user } = useAuth();
  const [hostProfile, setHostProfile] = useState<HostProfile | null>(null);
  const [hostListings, setHostListings] = useState<HostListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    if (hostId) {
      fetchHostData();
    }
  }, [hostId]);

  useEffect(() => {
    if (hostProfile?.id && user?.id) {
      checkFollowStatus();
    }
  }, [hostProfile?.id, user?.id]);

  const fetchHostData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching host data for ID:', hostId);

      // Fetch host profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', hostId)
        .maybeSingle();

      if (profileError) {
        console.error('Profile fetch error:', profileError);
        throw profileError;
      }

      if (!profile) {
        console.error('Host profile not found for ID:', hostId);
        
        // Check if this ID exists in the listings table as a user_id
        const { data: listing, error: listingError } = await supabase
          .from('listings')
          .select('user_id, profiles!listings_user_id_fkey(id, name, email, avatar_url, is_verified, created_at, city, country)')
          .eq('user_id', hostId)
          .limit(1)
          .single();
        
        if (!listingError && listing && listing.profiles) {
          console.log('Found host profile through listings table:', listing.profiles);
          setHostProfile(listing.profiles);
          const currentProfile = listing.profiles;
          
          // Continue with fetching listings and followers count
          await fetchHostListingsAndStats(currentProfile);
          return;
        } else {
          setError('Host profile not found');
          setLoading(false);
          return;
        }
      } else {
        setHostProfile(profile);
        await fetchHostListingsAndStats(profile);
      }

    } catch (err) {
      console.error('Error fetching host data:', err);
      setError('Failed to load host profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchHostListingsAndStats = async (currentProfile: HostProfile) => {
    try {
      // Fetch host listings
      const { data: listings, error: listingsError } = await supabase
        .from('listings')
        .select('*')
        .eq('user_id', currentProfile.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (listingsError) {
        console.error('Error fetching listings:', listingsError);
        // Don't throw error for listings, just show empty state
      } else {
        setHostListings(listings || []);
      }

      // Get followers count
      const { count: followersCount, error: followersError } = await supabase
        .from('host_follows')
        .select('*', { count: 'exact', head: true })
        .eq('host_id', currentProfile.id);

      if (!followersError) {
        setFollowersCount(followersCount || 0);
      }

    } catch (error) {
      console.error('Error fetching host listings and stats:', error);
    }
  };

  const checkFollowStatus = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('host_follows')
        .select('id')
        .eq('follower_id', user.id)
        .eq('host_id', hostProfile?.id || hostId)
        .maybeSingle();

      if (data) {
        setIsFollowing(true);
      } else {
        setIsFollowing(false);
      }
    } catch (error) {
      console.error('Error checking follow status:', error);
    }
  };

  const handleFollowToggle = async () => {
    if (!user?.id) {
      Alert.alert('Login Required', 'Please log in to follow hosts');
      return;
    }

    if (user.id === hostId) {
      Alert.alert('Error', 'You cannot follow yourself');
      return;
    }

    setFollowLoading(true);

    try {
      if (isFollowing) {
        // Unfollow
        const { error } = await supabase
          .from('host_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('host_id', hostProfile?.id || hostId);

        if (error) {
          throw error;
        }

        setIsFollowing(false);
        setFollowersCount(prev => Math.max(0, prev - 1));
        Alert.alert('Success', 'You are no longer following this host');
      } else {
        // Follow
        const { error } = await supabase
          .from('host_follows')
          .insert([{
            follower_id: user.id,
            host_id: hostProfile?.id || hostId as string,
          }]);

        if (error) {
          throw error;
        }

        setIsFollowing(true);
        setFollowersCount(prev => prev + 1);
        Alert.alert('Success', 'You are now following this host! You\'ll get notifications when they list new properties.');
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
      Alert.alert('Error', 'Failed to update follow status. Please try again.');
    } finally {
      setFollowLoading(false);
    }
  };

  const handleContactHost = () => {
    router.push('/chat/1');
  };

  const calculateHostStats = () => {
    const totalListings = hostListings.length;
    const averageRating = hostListings.length > 0 
      ? (hostListings.reduce((sum, listing) => sum + listing.rating, 0) / hostListings.length).toFixed(1)
      : '0.0';
    const totalReviews = hostListings.reduce((sum, listing) => sum + listing.review_count, 0);
    const joinedDate = hostProfile?.created_at 
      ? new Date(hostProfile.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
      : '';

    return { totalListings, averageRating, totalReviews, joinedDate };
  };

  const stats = calculateHostStats();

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
    hostHeader: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 24,
      marginBottom: 24,
      alignItems: 'center',
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.border,
      marginBottom: 16,
    },
    hostName: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    hostBadges: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 16,
    },
    verifiedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#10B981',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 16,
    },
    superhostBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.text,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 16,
    },
    badgeText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 4,
    },
    hostLocation: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 16,
    },
    hostStats: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      width: '100%',
      marginBottom: 20,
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
      textAlign: 'center',
    },
    hostActions: {
      flexDirection: 'row',
      gap: 12,
      width: '100%',
    },
    followButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.text,
      paddingVertical: 12,
      borderRadius: 12,
    },
    followButtonActive: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.text,
    },
    followButtonText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.background,
      marginLeft: 8,
    },
    followButtonTextActive: {
      color: theme.text,
    },
    contactButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 12,
      borderRadius: 12,
    },
    contactButtonText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 8,
    },
    sectionTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    listingsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 16,
      paddingBottom: 120,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 64,
    },
    emptyIcon: {
      marginBottom: 16,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    loadingText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 16,
      textAlign: 'center',
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    errorText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 16,
      textAlign: 'center',
    },
    retryButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 8,
      marginTop: 16,
    },
    retryButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Host Profile</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.text} />
          <Text style={styles.loadingText}>Loading host profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !hostProfile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Host Profile</Text>
        </View>
        <View style={styles.errorContainer}>
          <Home size={48} color={theme.textSecondary} style={styles.emptyIcon} />
          <Text style={styles.errorText}>{error || 'Host not found'}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchHostData}>
            <Text style={styles.retryButtonText}>Retry</Text>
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
        <Text style={styles.title}>Host Profile</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hostHeader}>
          {hostProfile.avatar_url ? (
            <Image source={{ uri: hostProfile.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar}>
              <User size={40} color={theme.textSecondary} />
            </View>
          )}
          
          <Text style={styles.hostName}>{hostProfile.name}</Text>
          
          <View style={styles.hostBadges}>
            {hostProfile.is_verified && (
              <View style={styles.verifiedBadge}>
                <Shield size={12} color="#FFFFFF" />
                <Text style={styles.badgeText}>Verified</Text>
              </View>
            )}
            {stats.totalReviews > 50 && parseFloat(stats.averageRating) >= 4.8 && (
              <View style={styles.superhostBadge}>
                <Star size={12} color="#FFFFFF" />
                <Text style={styles.badgeText}>Superhost</Text>
              </View>
            )}
          </View>

          {(hostProfile.city || hostProfile.country) && (
            <Text style={styles.hostLocation}>
              {hostProfile.city && hostProfile.country 
                ? `${hostProfile.city}, ${hostProfile.country}`
                : hostProfile.city || hostProfile.country
              }
            </Text>
          )}

          <View style={styles.hostStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalListings}</Text>
              <Text style={styles.statLabel}>Properties</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.averageRating}★</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.totalReviews}</Text>
              <Text style={styles.statLabel}>Reviews</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{followersCount}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
          </View>

          <View style={styles.hostActions}>
            <TouchableOpacity 
              style={[styles.followButton, isFollowing && styles.followButtonActive]}
              onPress={handleFollowToggle}
              disabled={followLoading}
            >
              {followLoading ? (
                <ActivityIndicator size="small" color={isFollowing ? theme.text : theme.background} />
              ) : (
                <>
                  {isFollowing ? (
                    <BellOff size={16} color={theme.text} />
                  ) : (
                    <Bell size={16} color={theme.background} />
                  )}
                  <Text style={[styles.followButtonText, isFollowing && styles.followButtonTextActive]}>
                    {isFollowing ? 'Following' : 'Follow'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.contactButton} onPress={handleContactHost}>
              <MessageCircle size={16} color={theme.text} />
              <Text style={styles.contactButtonText}>Contact</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          {hostProfile.name}'s Properties ({hostListings.length})
        </Text>

        {hostListings.length > 0 ? (
          <View style={styles.listingsGrid}>
            {hostListings.map((listing) => {
              // Transform listing to Property format for PropertyCard
              const property = {
                id: listing.id,
                name: listing.title,
                location: listing.location,
                description: listing.description,
                price: listing.price_per_night,
                hourlyPricing: {
                  fourHours: 25,
                  sixHours: 22,
                  twelveHours: 20,
                },
                rating: listing.rating,
                reviews: listing.review_count,
                image: listing.images[0] || 'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
                images: listing.images,
                amenities: listing.amenities,
                hostName: hostProfile.name,
                hostAvatar: hostProfile.avatar_url || '',
                isAvailable: listing.status === 'active',
                houseRules: {
                  checkIn: '3:00 PM',
                  checkOut: '11:00 AM',
                  maxGuests: listing.max_guests,
                  smokingAllowed: false,
                  petsAllowed: false,
                  partiesAllowed: false,
                  quietHours: '10:00 PM - 8:00 AM',
                  additionalRules: [],
                },
              };
              
              return <PropertyCard key={listing.id} property={property} />;
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Home size={48} color={theme.textSecondary} style={styles.emptyIcon} />
            <Text style={styles.emptyText}>
              {hostProfile.name} hasn't listed any properties yet.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}