import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, Shield, Chrome as Home, Star, CircleHelp as HelpCircle, LogOut, FileCheck, Heart, Users, Bell, BellOff, MessageCircle } from 'lucide-react-native';
import { getFollowedHosts, getFavoriteListings, FavoriteHost, FavoriteListing } from '@/lib/favorites';
import { PropertyCard } from '@/components/PropertyCard';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const [selectedTab, setSelectedTab] = React.useState<'menu' | 'favorites'>('menu');
  const [favoritesTab, setFavoritesTab] = React.useState<'hosts' | 'listings'>('hosts');
  const [followedHosts, setFollowedHosts] = React.useState<FavoriteHost[]>([]);
  const [favoriteListings, setFavoriteListings] = React.useState<FavoriteListing[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (selectedTab === 'favorites' && user?.id) {
      fetchFavorites();
    }
  }, [selectedTab, user?.id]);

  const fetchFavorites = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const [hosts, listings] = await Promise.all([
        getFollowedHosts(user.id),
        getFavoriteListings(user.id)
      ]);
      setFollowedHosts(hosts);
      setFavoriteListings(listings);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnfollowHost = async (hostId: string) => {
    // TODO: Implement unfollow functionality
    console.log('Unfollow host:', hostId);
  };

  const menuItems = [
    { icon: Settings, title: 'Account Settings', description: 'Manage your account details', action: () => router.push('/settings') },
    { icon: FileCheck, title: 'Identity Verification', description: 'Verify your identity for secure bookings', action: () => router.push('/kyc-verification') },
    { icon: HelpCircle, title: 'Customer Support', description: 'Get help and submit support tickets', action: () => router.push('/support') },
    ...(user?.isAdmin ? [{ icon: Shield, title: 'Admin Panel', description: 'Access admin dashboard', action: () => router.push('/admin') }] : []),
    { icon: Home, title: 'Host Your Space', description: 'Earn money hosting', action: () => router.push('/host-listings') },
    { icon: Star, title: 'Reviews', description: 'View your reviews', action: () => router.push('/user-reviews') },
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    tabsContainer: {
      flexDirection: 'row',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 4,
      marginHorizontal: 24,
      marginTop: 16,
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
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    tabTextActive: {
      color: theme.background,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 16,
    },
    header: {
      alignItems: 'center',
      paddingVertical: 32,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      marginBottom: 32,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      marginBottom: 16,
      backgroundColor: theme.surface,
    },
    name: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    email: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    verificationBadge: {
      backgroundColor: theme.text,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 16,
      marginTop: 8,
    },
    verificationText: {
      color: theme.background,
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
    },
    menuSection: {
      gap: 16,
      marginBottom: 32,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    menuItemContent: {
      flex: 1,
      marginLeft: 16,
    },
    menuItemTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    menuItemDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.text,
      padding: 16,
      borderRadius: 12,
      marginBottom: 140,
    },
    logoutText: {
      color: theme.text,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    favoritesContent: {
      paddingHorizontal: 24,
    },
    favoritesTabsContainer: {
      flexDirection: 'row',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 4,
      marginBottom: 24,
    },
    favoritesTab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 8,
    },
    favoritesTabActive: {
      backgroundColor: theme.text,
    },
    favoritesTabText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    favoritesTabTextActive: {
      color: theme.background,
    },
    hostCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    hostHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    hostAvatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.border,
      marginRight: 12,
    },
    hostInfo: {
      flex: 1,
    },
    hostName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    hostLocation: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 4,
    },
    hostBadges: {
      flexDirection: 'row',
      gap: 8,
    },
    verifiedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#10B981',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 12,
    },
    superhostBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.text,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 12,
    },
    badgeText: {
      fontSize: 10,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 4,
    },
    unfollowButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 20,
      padding: 8,
    },
    hostStats: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    hostStatItem: {
      alignItems: 'center',
    },
    hostStatValue: {
      fontSize: 14,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 2,
    },
    hostStatLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    hostActions: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 12,
    },
    hostActionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 8,
      borderRadius: 12,
    },
    hostActionText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 6,
    },
    listingsGrid: {
      paddingLeft: 24,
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
      marginBottom: 16,
    },
    exploreButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 12,
    },
    exploreButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
    loadingContainer: {
      alignItems: 'center',
      paddingVertical: 32,
    },
    loadingText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 16,
    },
  });

  const renderMenuTab = () => (
    <View style={styles.content}>
      <View style={styles.header}>
        {user?.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar} />
        )}
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {user?.isVerified && (
          <View style={styles.verificationBadge}>
            <Text style={styles.verificationText}>Verified</Text>
          </View>
        )}
        {user?.kycStatus && (
          <View style={[styles.verificationBadge, { 
            backgroundColor: user.kycStatus === 'verified' ? '#10B981' : 
                            user.kycStatus === 'pending' ? '#F59E0B' : 
                            user.kycStatus === 'rejected' ? '#EF4444' : theme.border 
          }]}>
            <Text style={styles.verificationText}>
              KYC: {user.kycStatus === 'verified' ? 'Verified' : 
                    user.kycStatus === 'pending' ? 'Pending' : 
                    user.kycStatus === 'rejected' ? 'Rejected' : 'Not Started'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.menuSection}>
        {menuItems.map((item, index) => (
          <TouchableOpacity key={index} style={styles.menuItem} onPress={item.action}>
            <item.icon size={24} color={theme.text} />
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemTitle}>{item.title}</Text>
              <Text style={styles.menuItemDescription}>{item.description}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <LogOut size={20} color={theme.text} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFavoritesTab = () => (
    <View style={styles.favoritesContent}>
      <View style={styles.favoritesTabsContainer}>
        <TouchableOpacity
          style={[styles.favoritesTab, favoritesTab === 'hosts' && styles.favoritesTabActive]}
          onPress={() => setFavoritesTab('hosts')}
        >
          <Text style={[styles.favoritesTabText, favoritesTab === 'hosts' && styles.favoritesTabTextActive]}>
            Followed Hosts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.favoritesTab, favoritesTab === 'listings' && styles.favoritesTabActive]}
          onPress={() => setFavoritesTab('listings')}
        >
          <Text style={[styles.favoritesTabText, favoritesTab === 'listings' && styles.favoritesTabTextActive]}>
            Favorite Listings
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.text} />
          <Text style={styles.loadingText}>Loading favorites...</Text>
        </View>
      ) : (
        <>
          {favoritesTab === 'hosts' ? (
            followedHosts.length > 0 ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                {followedHosts.map((host) => (
                  <TouchableOpacity
                    key={host.id}
                    style={styles.hostCard}
                    onPress={() => router.push(`/host/${host.id}`)}
                  >
                    <View style={styles.hostHeader}>
                      {host.avatar ? (
                        <Image source={{ uri: host.avatar }} style={styles.hostAvatar} />
                      ) : (
                        <View style={styles.hostAvatar} />
                      )}
                      <View style={styles.hostInfo}>
                        <Text style={styles.hostName}>{host.name}</Text>
                        {host.location && (
                          <Text style={styles.hostLocation}>{host.location}</Text>
                        )}
                        <View style={styles.hostBadges}>
                          {host.isVerified && (
                            <View style={styles.verifiedBadge}>
                              <Shield size={8} color="#FFFFFF" />
                              <Text style={styles.badgeText}>Verified</Text>
                            </View>
                          )}
                          {host.totalReviews > 50 && host.averageRating >= 4.8 && (
                            <View style={styles.superhostBadge}>
                              <Star size={8} color="#FFFFFF" />
                              <Text style={styles.badgeText}>Superhost</Text>
                            </View>
                          )}
                        </View>
                      </View>
                      <TouchableOpacity 
                        style={styles.unfollowButton}
                        onPress={() => handleUnfollowHost(host.id)}
                      >
                        <BellOff size={16} color={theme.text} />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.hostStats}>
                      <View style={styles.hostStatItem}>
                        <Text style={styles.hostStatValue}>{host.totalListings}</Text>
                        <Text style={styles.hostStatLabel}>Properties</Text>
                      </View>
                      <View style={styles.hostStatItem}>
                        <Text style={styles.hostStatValue}>{host.averageRating}★</Text>
                        <Text style={styles.hostStatLabel}>Rating</Text>
                      </View>
                      <View style={styles.hostStatItem}>
                        <Text style={styles.hostStatValue}>{host.totalReviews}</Text>
                        <Text style={styles.hostStatLabel}>Reviews</Text>
                      </View>
                      <View style={styles.hostStatItem}>
                        <Text style={styles.hostStatValue}>{host.followedDate}</Text>
                        <Text style={styles.hostStatLabel}>Followed</Text>
                      </View>
                    </View>

                    <View style={styles.hostActions}>
                      <TouchableOpacity 
                        style={styles.hostActionButton}
                        onPress={() => router.push(`/host/${host.id}`)}
                      >
                        <Home size={14} color={theme.text} />
                        <Text style={styles.hostActionText}>View Profile</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.hostActionButton}
                        onPress={() => router.push('/chat/1')}
                      >
                        <MessageCircle size={14} color={theme.text} />
                        <Text style={styles.hostActionText}>Message</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <View style={styles.emptyState}>
                <Users size={48} color={theme.textSecondary} style={styles.emptyIcon} />
                <Text style={styles.emptyText}>
                  You're not following any hosts yet.{'\n'}
                  Follow hosts to get notified when they list new properties!
                </Text>
                <TouchableOpacity 
                  style={styles.exploreButton}
                  onPress={() => router.push('/(tabs)')}
                >
                  <Text style={styles.exploreButtonText}>Explore Hosts</Text>
                </TouchableOpacity>
              </View>
            )
          ) : (
            favoriteListings.length > 0 ? (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.listingsGrid}
              >
                {favoriteListings.map((listing) => {
                  // Transform to Property format for PropertyCard
                  const property = {
                    id: listing.id,
                    name: listing.title,
                    location: listing.location,
                    description: '',
                    price: listing.price,
                    hourlyPricing: {
                      fourHours: 25,
                      sixHours: 22,
                      twelveHours: 20,
                    },
                    rating: listing.rating,
                    reviews: listing.reviews,
                    image: listing.image,
                    images: [listing.image],
                    amenities: [],
                    hostName: listing.hostName,
                    hostAvatar: listing.hostAvatar || '',
                    isAvailable: listing.isAvailable,
                    houseRules: {
                      checkIn: '3:00 PM',
                      checkOut: '11:00 AM',
                      maxGuests: 4,
                      smokingAllowed: false,
                      petsAllowed: false,
                      partiesAllowed: false,
                      quietHours: '10:00 PM - 8:00 AM',
                      additionalRules: [],
                    },
                  };
                  
                  return <PropertyCard key={listing.id} property={property} />;
                })}
              </ScrollView>
            ) : (
              <View style={styles.emptyState}>
                <Heart size={48} color={theme.textSecondary} style={styles.emptyIcon} />
                <Text style={styles.emptyText}>
                  No favorite listings yet.{'\n'}
                  Tap the heart icon on properties you love!
                </Text>
                <TouchableOpacity 
                  style={styles.exploreButton}
                  onPress={() => router.push('/(tabs)')}
                >
                  <Text style={styles.exploreButtonText}>Explore Properties</Text>
                </TouchableOpacity>
              </View>
            )
          )}
        </>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'menu' && styles.tabActive]}
          onPress={() => setSelectedTab('menu')}
        >
          <Text style={[styles.tabText, selectedTab === 'menu' && styles.tabTextActive]}>
            Profile
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'favorites' && styles.tabActive]}
          onPress={() => setSelectedTab('favorites')}
        >
          <Text style={[styles.tabText, selectedTab === 'favorites' && styles.tabTextActive]}>
            Favorites
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {selectedTab === 'menu' ? renderMenuTab() : renderFavoritesTab()}
      </ScrollView>
    </SafeAreaView>
  );
}