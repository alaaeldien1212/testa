import { supabase } from './supabase';

export interface FavoriteHost {
  id: string;
  name: string;
  avatar?: string;
  isVerified: boolean;
  totalListings: number;
  averageRating: number;
  totalReviews: number;
  followedDate: string;
  location?: string;
}

export interface FavoriteListing {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  hostName: string;
  hostAvatar?: string;
  favoritedDate: string;
  isAvailable: boolean;
}

/**
 * Get user's followed hosts
 */
export const getFollowedHosts = async (userId: string): Promise<FavoriteHost[]> => {
  try {
    const { data, error } = await supabase
      .from('host_follows')
      .select(`
        id,
        created_at,
        profiles!host_follows_host_id_fkey (
          id,
          name,
          avatar_url,
          is_verified,
          city,
          country
        )
      `)
      .eq('follower_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching followed hosts:', error);
      throw error;
    }

    // Transform data and get additional stats for each host
    const followedHosts: FavoriteHost[] = [];
    
    for (const follow of data || []) {
      const hostProfile = follow.profiles;
      if (!hostProfile) continue;

      // Get host's listings stats
      const { data: listings, error: listingsError } = await supabase
        .from('listings')
        .select('rating, review_count')
        .eq('user_id', hostProfile.id)
        .eq('status', 'active');

      let totalListings = 0;
      let averageRating = 0;
      let totalReviews = 0;

      if (!listingsError && listings) {
        totalListings = listings.length;
        totalReviews = listings.reduce((sum, listing) => sum + (listing.review_count || 0), 0);
        averageRating = listings.length > 0 
          ? listings.reduce((sum, listing) => sum + (listing.rating || 0), 0) / listings.length
          : 0;
      }

      followedHosts.push({
        id: hostProfile.id,
        name: hostProfile.name || 'Unknown Host',
        avatar: hostProfile.avatar_url,
        isVerified: hostProfile.is_verified || false,
        totalListings,
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews,
        followedDate: new Date(follow.created_at).toISOString().split('T')[0],
        location: hostProfile.city && hostProfile.country 
          ? `${hostProfile.city}, ${hostProfile.country}`
          : hostProfile.city || hostProfile.country,
      });
    }

    return followedHosts;
  } catch (error) {
    console.error('Error in getFollowedHosts:', error);
    throw error;
  }
};

/**
 * Get user's favorite listings
 */
export const getFavoriteListings = async (userId: string): Promise<FavoriteListing[]> => {
  try {
    const { data, error } = await supabase
      .from('favorites')
      .select(`
        id,
        created_at,
        listings!favorites_listing_id_fkey (
          id,
          title,
          location,
          price_per_night,
          rating,
          review_count,
          images,
          status,
          profiles!listings_user_id_fkey (
            name,
            avatar_url
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching favorite listings:', error);
      throw error;
    }

    const favoriteListings: FavoriteListing[] = (data || []).map(favorite => {
      const listing = favorite.listings;
      const host = listing?.profiles;
      
      return {
        id: listing?.id || '',
        title: listing?.title || 'Unknown Property',
        location: listing?.location || '',
        price: listing?.price_per_night || 0,
        rating: listing?.rating || 0,
        reviews: listing?.review_count || 0,
        image: listing?.images?.[0] || '',
        hostName: host?.name || 'Unknown Host',
        hostAvatar: host?.avatar_url,
        favoritedDate: new Date(favorite.created_at).toISOString().split('T')[0],
        isAvailable: listing?.status === 'active',
      };
    });

    return favoriteListings;
  } catch (error) {
    console.error('Error in getFavoriteListings:', error);
    throw error;
  }
};

/**
 * Add listing to favorites
 */
export const addToFavorites = async (userId: string, listingId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('favorites')
      .insert([{
        user_id: userId,
        listing_id: listingId,
      }]);

    if (error) {
      console.error('Error adding to favorites:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in addToFavorites:', error);
    throw error;
  }
};

/**
 * Remove listing from favorites
 */
export const removeFromFavorites = async (userId: string, listingId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('listing_id', listingId);

    if (error) {
      console.error('Error removing from favorites:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in removeFromFavorites:', error);
    throw error;
  }
};

/**
 * Check if listing is favorited by user
 */
export const isListingFavorited = async (userId: string, listingId: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('listing_id', listingId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error checking favorite status:', error);
      return false;
    }

    return !!data;
  } catch (error) {
    console.error('Error in isListingFavorited:', error);
    return false;
  }
};

/**
 * Get favorites count for a listing
 */
export const getFavoritesCount = async (listingId: string): Promise<number> => {
  try {
    const { count, error } = await supabase
      .from('favorites')
      .select('*', { count: 'exact', head: true })
      .eq('listing_id', listingId);

    if (error) {
      console.error('Error getting favorites count:', error);
      return 0;
    }

    return count || 0;
  } catch (error) {
    console.error('Error in getFavoritesCount:', error);
    return 0;
  }
};