import { supabase } from './supabase';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isHost: boolean;
  isVerified: boolean;
  kycStatus: 'not_started' | 'pending' | 'verified' | 'rejected';
  joinedDate: string;
  totalBookings: number;
  totalEarnings: number;
  status: 'active' | 'suspended' | 'banned';
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
}

export interface KYCVerification {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  submittedDate: string;
  status: 'pending' | 'approved' | 'rejected';
  idType: 'passport' | 'drivers_license' | 'national_id';
  documents: {
    idFront: string;
    idBack?: string;
    selfie: string;
  };
  country: string;
  reviewedBy?: string;
  reviewedDate?: string;
  rejectionReason?: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  city: string;
  postalCode: string;
  dateOfBirth?: string;
}

/**
 * Fetch all users for admin panel
 */
export const fetchAdminUsers = async (): Promise<AdminUser[]> => {
  try {
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching users:', error);
      throw error;
    }

    // Transform profiles to AdminUser format
    const adminUsers: AdminUser[] = profiles.map(profile => ({
      id: profile.id,
      name: profile.name || 'Unknown',
      email: profile.email || '',
      avatar: profile.avatar_url,
      isHost: profile.is_host || false,
      isVerified: profile.is_verified || false,
      kycStatus: profile.kyc_status || 'not_started',
      joinedDate: new Date(profile.created_at).toISOString().split('T')[0],
      totalBookings: 0, // TODO: Add bookings table and count
      totalEarnings: 0, // TODO: Add earnings calculation
      status: 'active', // TODO: Add status field to profiles
      phone: profile.phone,
      address: profile.address,
      city: profile.city,
      country: profile.country,
    }));

    return adminUsers;
  } catch (error) {
    console.error('Error in fetchAdminUsers:', error);
    throw error;
  }
};

/**
 * Fetch all KYC verifications for admin panel
 */
export const fetchKYCVerifications = async (): Promise<KYCVerification[]> => {
  try {
    const { data: verifications, error } = await supabase
      .from('kyc_verifications')
      .select(`
        *,
        profiles!kyc_verifications_user_id_fkey (
          name,
          email,
          avatar_url
        )
      `)
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error fetching KYC verifications:', error);
      throw error;
    }

    // Transform verifications to KYCVerification format
    const kycVerifications: KYCVerification[] = verifications.map(verification => ({
      id: verification.id,
      userId: verification.user_id,
      userName: verification.profiles?.name || 'Unknown',
      userEmail: verification.profiles?.email || '',
      userAvatar: verification.profiles?.avatar_url,
      submittedDate: new Date(verification.submitted_at).toISOString().split('T')[0],
      status: verification.status,
      idType: verification.id_type,
      documents: {
        idFront: verification.id_front_url,
        idBack: verification.id_back_url,
        selfie: verification.selfie_url,
      },
      country: verification.country,
      reviewedBy: verification.reviewed_by,
      reviewedDate: verification.reviewed_at ? new Date(verification.reviewed_at).toISOString().split('T')[0] : undefined,
      rejectionReason: verification.rejection_reason,
      firstName: verification.first_name,
      lastName: verification.last_name,
      phoneNumber: verification.phone_number,
      address: verification.address,
      city: verification.city,
      postalCode: verification.postal_code,
      dateOfBirth: verification.date_of_birth,
    }));

    return kycVerifications;
  } catch (error) {
    console.error('Error in fetchKYCVerifications:', error);
    throw error;
  }
};

/**
 * Approve a KYC verification
 */
export const approveKYCVerification = async (verificationId: string, adminUserId: string): Promise<void> => {
  try {
    // Get the user ID from the verification first
    const { data: verification, error: fetchError } = await supabase
      .from('kyc_verifications')
      .select('user_id')
      .eq('id', verificationId)
      .single();

    if (fetchError) {
      console.error('Error fetching verification:', fetchError);
      throw fetchError;
    }

    // Update user's verification status first
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        is_verified: true,
        kyc_status: 'verified',
        updated_at: new Date().toISOString(),
      })
      .eq('id', verification.user_id);

    if (profileError) {
      console.error('Error updating user profile:', profileError);
      throw profileError;
    }

    // Then update KYC verification status
    const { error: kycError } = await supabase
      .from('kyc_verifications')
      .update({
        status: 'approved',
        reviewed_at: new Date().toISOString(),
        reviewed_by: adminUserId,
      })
      .eq('id', verificationId);

    if (kycError) {
      console.error('Error updating KYC verification:', kycError);
      throw kycError;
    }
  } catch (error) {
    console.error('Error in approveKYCVerification:', error);
    throw error;
  }
};

/**
 * Reject a KYC verification
 */
export const rejectKYCVerification = async (
  verificationId: string, 
  adminUserId: string, 
  rejectionReason: string
): Promise<void> => {
  try {
    const { error } = await supabase
      .from('kyc_verifications')
      .update({
        status: 'rejected',
        reviewed_at: new Date().toISOString(),
        reviewed_by: adminUserId,
        rejection_reason: rejectionReason,
      })
      .eq('id', verificationId);

    if (error) {
      console.error('Error rejecting KYC verification:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in rejectKYCVerification:', error);
    throw error;
  }
};

/**
 * Get admin statistics
 */
export const getAdminStats = async () => {
  try {
    // Get total users
    const { count: totalUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    // Get total hosts
    const { count: totalHosts } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('is_host', true);

    // Get pending KYC verifications
    const { count: pendingKYC } = await supabase
      .from('kyc_verifications')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    // Get verified users
    const { count: verifiedUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('kyc_status', 'verified');

    return {
      totalUsers: totalUsers || 0,
      totalHosts: totalHosts || 0,
      pendingKYC: pendingKYC || 0,
      verifiedUsers: verifiedUsers || 0,
    };
  } catch (error) {
    console.error('Error getting admin stats:', error);
    return {
      totalUsers: 0,
      totalHosts: 0,
      pendingKYC: 0,
      verifiedUsers: 0,
    };
  }
};

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  address?: string;
  city?: string;
  country?: string;
  isHost: boolean;
  isVerified: boolean;
  kycStatus: 'not_started' | 'pending' | 'verified' | 'rejected';
  joinedDate: string;
  lastActive: string;
  totalBookings: number;
  totalEarnings: number;
  totalSpent: number;
  status: 'active' | 'suspended' | 'banned';
  documents: {
    idFront?: string;
    idBack?: string;
    selfie?: string;
    idType?: string;
  };
  listings: UserListing[];
  bookingHistory: UserBooking[];
  hostingHistory: HostBooking[];
  reviews: number;
  rating: number;
}

export interface UserListing {
  id: string;
  name: string;
  location: string;
  price: number;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  image: string;
  bookings: number;
  earnings: number;
  rating: number;
  reviews: number;
  createdDate: string;
}

export interface UserBooking {
  id: string;
  propertyName: string;
  propertyImage: string;
  hostName: string;
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'completed' | 'cancelled' | 'upcoming';
  bookingDate: string;
}

export interface HostBooking {
  id: string;
  propertyName: string;
  propertyImage: string;
  guestName: string;
  guestAvatar?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  hostEarnings: number;
  status: 'completed' | 'cancelled' | 'upcoming';
  bookingDate: string;
}

/**
 * Fetch comprehensive user profile data for admin
 */
export const fetchUserProfile = async (userId: string): Promise<UserProfile> => {
  try {
    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError) {
      console.error('Error fetching user profile:', profileError);
      throw profileError;
    }

    // Get KYC verification documents
    const { data: kycData, error: kycError } = await supabase
      .from('kyc_verifications')
      .select('*')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false })
      .limit(1)
      .single();

    // Generate signed URLs for documents if they exist
    let idFrontUrl = kycData?.id_front_url || '';
    let idBackUrl = kycData?.id_back_url || '';
    let selfieUrl = kycData?.selfie_url || '';

    if (kycData?.id_front_url) {
      try {
        const filePath = kycData.id_front_url.replace(/^https:\/\/[^\/]+\/storage\/v1\/object\/public\/kyc-documents\//, '');
        const { data: idFrontData } = await supabase.storage
          .from('kyc-documents')
          .createSignedUrl(filePath, 3600); // 1 hour expiry
        if (idFrontData?.signedUrl) {
          idFrontUrl = idFrontData.signedUrl;
          console.log('Generated signed URL for ID front:', idFrontUrl);
        }
      } catch (error) {
        console.error('Error getting signed URL for ID front:', error);
        // Keep the original URL as fallback
      }
    }

    if (kycData?.id_back_url) {
      try {
        const filePath = kycData.id_back_url.replace(/^https:\/\/[^\/]+\/storage\/v1\/object\/public\/kyc-documents\//, '');
        const { data: idBackData } = await supabase.storage
          .from('kyc-documents')
          .createSignedUrl(filePath, 3600); // 1 hour expiry
        if (idBackData?.signedUrl) {
          idBackUrl = idBackData.signedUrl;
          console.log('Generated signed URL for ID back:', idBackUrl);
        }
      } catch (error) {
        console.error('Error getting signed URL for ID back:', error);
        // Keep the original URL as fallback
      }
    }

    if (kycData?.selfie_url) {
      try {
        const filePath = kycData.selfie_url.replace(/^https:\/\/[^\/]+\/storage\/v1\/object\/public\/kyc-documents\//, '');
        const { data: selfieData } = await supabase.storage
          .from('kyc-documents')
          .createSignedUrl(filePath, 3600); // 1 hour expiry
        if (selfieData?.signedUrl) {
          selfieUrl = selfieData.signedUrl;
          console.log('Generated signed URL for selfie:', selfieUrl);
        }
      } catch (error) {
        console.error('Error getting signed URL for selfie:', error);
        // Keep the original URL as fallback
      }
    }

    // Get user's listings (if they're a host)
    const { data: listings, error: listingsError } = await supabase
      .from('listings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    // Get user's bookings (as a guest)
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select(`
        *,
        listings!bookings_listing_id_fkey (
          title,
          images,
          location
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    // Get hosting history (bookings for user's listings)
    const { data: hostingHistory, error: hostingError } = await supabase
      .from('bookings')
      .select(`
        *,
        profiles!bookings_user_id_fkey (
          name,
          avatar_url
        ),
        listings!bookings_listing_id_fkey (
          title,
          images
        )
      `)
      .in('listing_id', listings?.map(l => l.id) || [])
      .order('created_at', { ascending: false });

    // Calculate totals
    const totalBookings = bookings?.length || 0;
    const totalSpent = bookings?.reduce((sum, booking) => sum + (booking.total_amount || 0), 0) || 0;
    const totalEarnings = hostingHistory?.reduce((sum, booking) => sum + (booking.host_earnings || 0), 0) || 0;

    // Transform data to match interface
    const userProfile: UserProfile = {
      id: profile.id,
      name: profile.name || 'Unknown',
      email: profile.email || '',
      phone: profile.phone,
      avatar: profile.avatar_url,
      address: profile.address,
      city: profile.city,
      country: profile.country,
      isHost: profile.is_host || false,
      isVerified: profile.is_verified || false,
      kycStatus: profile.kyc_status || 'not_started',
      joinedDate: new Date(profile.created_at).toISOString().split('T')[0],
      lastActive: new Date(profile.updated_at).toISOString().split('T')[0],
      totalBookings,
      totalEarnings,
      totalSpent,
      status: 'active', // TODO: Add status field to profiles table
      documents: {
        idFront: idFrontUrl,
        idBack: idBackUrl,
        selfie: selfieUrl,
        idType: kycData?.id_type || '',
      },
      listings: listings?.map(listing => ({
        id: listing.id,
        name: listing.title,
        location: listing.location,
        price: listing.price_per_night,
        status: listing.status || 'active',
        image: listing.images?.[0] || '',
        bookings: 0, // TODO: Count bookings for this listing
        earnings: 0, // TODO: Calculate earnings for this listing
        rating: listing.rating || 0,
        reviews: listing.review_count || 0,
        createdDate: new Date(listing.created_at).toISOString().split('T')[0],
      })) || [],
      bookingHistory: bookings?.map(booking => ({
        id: booking.id,
        propertyName: booking.listings?.title || 'Unknown Property',
        propertyImage: booking.listings?.images?.[0] || '',
        hostName: 'Unknown Host', // TODO: Get host name
        location: booking.listings?.location || '',
        checkIn: new Date(booking.check_in_date).toISOString().split('T')[0],
        checkOut: new Date(booking.check_out_date).toISOString().split('T')[0],
        guests: booking.guest_count || 1,
        totalPrice: booking.total_amount || 0,
        status: booking.status || 'upcoming',
        bookingDate: new Date(booking.created_at).toISOString().split('T')[0],
      })) || [],
      hostingHistory: hostingHistory?.map(booking => ({
        id: booking.id,
        propertyName: booking.listings?.title || 'Unknown Property',
        propertyImage: booking.listings?.images?.[0] || '',
        guestName: booking.profiles?.name || 'Unknown Guest',
        guestAvatar: booking.profiles?.avatar_url,
        checkIn: new Date(booking.check_in_date).toISOString().split('T')[0],
        checkOut: new Date(booking.check_out_date).toISOString().split('T')[0],
        guests: booking.guest_count || 1,
        totalPrice: booking.total_amount || 0,
        hostEarnings: booking.host_earnings || 0,
        status: booking.status || 'upcoming',
        bookingDate: new Date(booking.created_at).toISOString().split('T')[0],
      })) || [],
      reviews: 0, // TODO: Count user reviews
      rating: 0, // TODO: Calculate average rating
    };

    return userProfile;
  } catch (error) {
    console.error('Error in fetchUserProfile:', error);
    throw error;
  }
};

/**
 * Verify a user (approve their KYC and mark as verified)
 */
export const verifyUser = async (userId: string, adminUserId: string): Promise<void> => {
  try {
    // Update user's verification status
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        is_verified: true,
        kyc_status: 'verified',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (profileError) {
      console.error('Error updating user profile:', profileError);
      throw profileError;
    }

    // Update KYC verification status if exists
    const { error: kycError } = await supabase
      .from('kyc_verifications')
      .update({
        status: 'approved',
        reviewed_at: new Date().toISOString(),
        reviewed_by: adminUserId,
      })
      .eq('user_id', userId)
      .eq('status', 'pending');

    if (kycError && kycError.code !== 'PGRST116') { // PGRST116 = no rows affected
      console.error('Error updating KYC verification:', kycError);
      // Don't throw error for KYC update as it might not exist
    }
  } catch (error) {
    console.error('Error in verifyUser:', error);
    throw error;
  }
};

/**
 * Suspend a user
 */
export const suspendUser = async (userId: string, reason: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        status: 'suspended',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      console.error('Error suspending user:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in suspendUser:', error);
    throw error;
  }
};

/**
 * Ban a user
 */
export const banUser = async (userId: string, reason: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('profiles')
      .update({
        status: 'banned',
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (error) {
      console.error('Error banning user:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in banUser:', error);
    throw error;
  }
};

export interface KYCVerificationDetail {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  submittedDate: string;
  status: 'pending' | 'approved' | 'rejected';
  idType: 'passport' | 'drivers_license' | 'national_id';
  personalInfo: {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
    dateOfBirth?: string;
  };
  documents: {
    idFront: string;
    idBack?: string;
    selfie: string;
  };
  reviewedBy?: string;
  reviewedDate?: string;
  rejectionReason?: string;
  notes?: string;
  riskScore?: number;
  verificationChecks: {
    documentQuality: 'pass' | 'fail' | 'pending';
    faceMatch: 'pass' | 'fail' | 'pending';
    addressVerification: 'pass' | 'fail' | 'pending';
    duplicateCheck: 'pass' | 'fail' | 'pending';
  };
}

/**
 * List all KYC verifications (for debugging)
 */
export const listAllKYCVerifications = async () => {
  try {
    const { data, error } = await supabase
      .from('kyc_verifications')
      .select('*')
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error listing KYC verifications:', error);
      throw error;
    }

    console.log('All KYC verifications:', data);
    return data;
  } catch (error) {
    console.error('Error in listAllKYCVerifications:', error);
    throw error;
  }
};

/**
 * Create a test KYC verification (for debugging)
 */
export const createTestKYCVerification = async (userId: string) => {
  try {
    const testVerification = {
      user_id: userId,
      status: 'pending',
      id_type: 'passport',
      first_name: 'Test',
      last_name: 'User',
      phone_number: '+1234567890',
      address: '123 Test Street',
      city: 'Test City',
      country: 'United States',
      postal_code: '12345',
      id_front_url: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=800',
      id_back_url: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=800',
      selfie_url: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=800',
      submitted_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('kyc_verifications')
      .insert([testVerification])
      .select()
      .single();

    if (error) {
      console.error('Error creating test KYC verification:', error);
      throw error;
    }

    console.log('Test KYC verification created:', data);
    return data;
  } catch (error) {
    console.error('Error in createTestKYCVerification:', error);
    throw error;
  }
};

/**
 * Fetch KYC verification details by ID
 */
export const fetchKYCVerificationDetail = async (verificationId: string): Promise<KYCVerificationDetail> => {
  try {
    console.log('Fetching KYC verification details for ID:', verificationId);
    
    // Get KYC verification details
    const { data: kycData, error: kycError } = await supabase
      .from('kyc_verifications')
      .select('*')
      .eq('id', verificationId)
      .maybeSingle();

    if (kycError) {
      console.error('Error fetching KYC verification:', kycError);
      throw kycError;
    }

    if (!kycData) {
      throw new Error('KYC verification not found');
    }

    console.log('KYC Data fetched:', kycData);

    // Get user profile
    const { data: userProfile, error: userError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', kycData.user_id)
      .maybeSingle();

    if (userError) {
      console.error('Error fetching user profile:', userError);
      throw userError;
    }

    if (!userProfile) {
      throw new Error('User profile not found');
    }

    console.log('User profile fetched:', userProfile);

    // For now, use the direct URLs since they seem to be working
    // The documents are being uploaded successfully as we can see from the logs
    let idFrontUrl = kycData.id_front_url || '';
    let idBackUrl = kycData.id_back_url || '';
    let selfieUrl = kycData.selfie_url || '';

    // Try to get signed URLs if the documents exist
    if (kycData.id_front_url) {
      try {
        // Extract the file path from the URL
        const filePath = kycData.id_front_url.replace(/^.*\/kyc-documents\//, '');
        const { data: idFrontData } = await supabase.storage
          .from('kyc-documents')
          .createSignedUrl(filePath, 3600); // 1 hour expiry
        if (idFrontData?.signedUrl) {
          idFrontUrl = idFrontData.signedUrl;
          console.log('Generated signed URL for ID front:', idFrontData.signedUrl);
        }
      } catch (error) {
        console.error('Error getting signed URL for ID front:', error);
        // Keep the original URL as fallback
      }
    }

    if (kycData.id_back_url) {
      try {
        // Extract the file path from the URL
        const filePath = kycData.id_back_url.replace(/^.*\/kyc-documents\//, '');
        const { data: idBackData } = await supabase.storage
          .from('kyc-documents')
          .createSignedUrl(filePath, 3600); // 1 hour expiry
        if (idBackData?.signedUrl) {
          idBackUrl = idBackData.signedUrl;
          console.log('Generated signed URL for ID back:', idBackData.signedUrl);
        }
      } catch (error) {
        console.error('Error getting signed URL for ID back:', error);
        // Keep the original URL as fallback
      }
    }

    if (kycData.selfie_url) {
      try {
        // Extract the file path from the URL
        const filePath = kycData.selfie_url.replace(/^.*\/kyc-documents\//, '');
        const { data: selfieData } = await supabase.storage
          .from('kyc-documents')
          .createSignedUrl(filePath, 3600); // 1 hour expiry
        if (selfieData?.signedUrl) {
          selfieUrl = selfieData.signedUrl;
          console.log('Generated signed URL for selfie:', selfieData.signedUrl);
        }
      } catch (error) {
        console.error('Error getting signed URL for selfie:', error);
        // Keep the original URL as fallback
      }
    }

    // Transform data to match interface
    const verificationDetail: KYCVerificationDetail = {
      id: kycData.id,
      userId: kycData.user_id,
      userName: userProfile.name || 'Unknown User',
      userEmail: userProfile.email || '',
      userAvatar: userProfile.avatar_url,
      submittedDate: new Date(kycData.submitted_at).toISOString().split('T')[0],
      status: kycData.status,
      idType: kycData.id_type,
      personalInfo: {
        firstName: kycData.first_name || '',
        lastName: kycData.last_name || '',
        phoneNumber: kycData.phone_number || '',
        address: kycData.address || '',
        city: kycData.city || '',
        country: kycData.country || '',
        postalCode: kycData.postal_code || '',
        dateOfBirth: kycData.date_of_birth,
      },
      documents: {
        idFront: idFrontUrl,
        idBack: idBackUrl,
        selfie: selfieUrl,
      },
      reviewedBy: kycData.reviewed_by,
      reviewedDate: kycData.reviewed_at ? new Date(kycData.reviewed_at).toISOString().split('T')[0] : undefined,
      rejectionReason: kycData.rejection_reason,
      notes: kycData.notes,
      riskScore: kycData.risk_score,
      verificationChecks: {
        documentQuality: kycData.document_quality || 'pending',
        faceMatch: kycData.face_match || 'pending',
        addressVerification: kycData.address_verification || 'pending',
        duplicateCheck: kycData.duplicate_check || 'pending',
      },
    };

    console.log('Transformed verification detail:', verificationDetail);
    console.log('Documents:', verificationDetail.documents);

    return verificationDetail;
  } catch (error) {
    console.error('Error in fetchKYCVerificationDetail:', error);
    throw error;
  }
}; 

export interface Property {
  id: string;
  name: string;
  location: string;
  description: string;
  price: number;
  hourlyPricing: {
    fourHours: number;
    sixHours: number;
    twelveHours: number;
  };
  rating: number;
  reviews: number;
  image: string;
  images: string[];
  amenities: string[];
  hostName: string;
  hostId: string;
  hostAvatar?: string;
  isAvailable: boolean;
  houseRules: {
    checkIn: string;
    checkOut: string;
    maxGuests: number;
    smokingAllowed: boolean;
    petsAllowed: boolean;
    partiesAllowed: boolean;
    quietHours: string;
    additionalRules: string[];
  };
}

/**
 * Fetch all active/approved properties for home page and search
 */
export const fetchActiveProperties = async (): Promise<Property[]> => {
  try {
    console.log('Fetching active properties...');
    
    const { data: listings, error } = await supabase
      .from('listings')
      .select(`
        *,
        profiles:user_id (
          id,
          name,
          avatar_url
        )
      `)
      .in('status', ['active', 'approved'])
      .order('created_at', { ascending: false });

    console.log('Raw listings data:', listings);
    console.log('Error if any:', error);

    if (error) {
      console.error('Error fetching properties:', error);
      throw error;
    }

    console.log('Found listings:', listings?.length || 0);

    // Transform listings to Property format
    const properties: Property[] = listings.map(listing => ({
      id: listing.id,
      name: listing.title,
      location: listing.location,
      description: listing.description,
      price: parseFloat(listing.price_per_night) || 0,
      hourlyPricing: listing.hourly_pricing || {
        fourHours: 0,
        sixHours: 0,
        twelveHours: 0
      },
      rating: parseFloat(listing.rating) || 0,
      reviews: listing.review_count || 0,
      image: listing.images && listing.images.length > 0 ? listing.images[0] : '',
      images: listing.images || [],
      amenities: listing.amenities || [],
      hostName: listing.profiles?.name || 'Unknown Host',
      hostId: listing.user_id,
      hostAvatar: listing.profiles?.avatar_url,
      isAvailable: listing.status === 'active',
      houseRules: {
        checkIn: listing.house_rules?.checkIn || '3:00 PM',
        checkOut: listing.house_rules?.checkOut || '11:00 AM',
        maxGuests: listing.max_guests || 2,
        smokingAllowed: listing.house_rules?.smokingAllowed || false,
        petsAllowed: listing.house_rules?.petsAllowed || false,
        partiesAllowed: listing.house_rules?.partiesAllowed || false,
        quietHours: listing.house_rules?.quietHours || '10:00 PM - 8:00 AM',
        additionalRules: listing.house_rules?.additionalRules || []
      }
    }));

    console.log('Transformed properties:', properties);
    
    // Log host data for debugging
    properties.forEach((property, index) => {
      console.log(`Property ${index + 1} host data:`, {
        hostId: property.hostId,
        hostName: property.hostName,
        hostAvatar: property.hostAvatar
      });
    });
    
    return properties;
  } catch (error) {
    console.error('Error in fetchActiveProperties:', error);
    throw error;
  }
};

/**
 * Search properties with filters
 */
export const searchProperties = async (filters: {
  location?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  amenities?: string[];
}): Promise<Property[]> => {
  try {
    let query = supabase
      .from('listings')
      .select(`
        *,
        profiles!listings_user_id_fkey (
          id,
          name,
          avatar_url,
          is_verified
        )
      `)
      .eq('status', 'active');

    // Apply filters
    if (filters.location) {
      query = query.ilike('location', `%${filters.location}%`);
    }

    if (filters.minPrice !== undefined) {
      query = query.gte('price_per_night', filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      query = query.lte('price_per_night', filters.maxPrice);
    }

    if (filters.guests) {
      query = query.gte('max_guests', filters.guests);
    }

    if (filters.amenities && filters.amenities.length > 0) {
      // Filter by amenities (if any of the required amenities are in the listing's amenities)
      query = query.overlaps('amenities', filters.amenities);
    }

    const { data: listings, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Error searching properties:', error);
      throw error;
    }

    // Transform listings to Property format (same as fetchActiveProperties)
    const properties: Property[] = listings.map(listing => ({
      id: listing.id,
      name: listing.title,
      location: listing.location,
      description: listing.description,
      price: parseFloat(listing.price_per_night) || 0,
      hourlyPricing: listing.hourly_pricing || {
        fourHours: 0,
        sixHours: 0,
        twelveHours: 0
      },
      rating: parseFloat(listing.rating) || 0,
      reviews: listing.review_count || 0,
      image: listing.images && listing.images.length > 0 ? listing.images[0] : '',
      images: listing.images || [],
      amenities: listing.amenities || [],
      hostName: listing.profiles?.name || `Host ${listing.user_id.slice(0, 8)}`,
      hostId: listing.profiles?.id || listing.user_id,
      hostAvatar: listing.profiles?.avatar_url || '',
      isAvailable: listing.status === 'active',
      houseRules: {
        checkIn: listing.house_rules?.checkIn || '3:00 PM',
        checkOut: listing.house_rules?.checkOut || '11:00 AM',
        maxGuests: listing.max_guests || 2,
        smokingAllowed: listing.house_rules?.smokingAllowed || false,
        petsAllowed: listing.house_rules?.petsAllowed || false,
        partiesAllowed: listing.house_rules?.partiesAllowed || false,
        quietHours: listing.house_rules?.quietHours || '10:00 PM - 8:00 AM',
        additionalRules: listing.house_rules?.additionalRules || []
      }
    }));

    return properties;
  } catch (error) {
    console.error('Error in searchProperties:', error);
    throw error;
  }
}; 

export interface AdminListing {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatar?: string;
  propertyName: string;
  location: string;
  price: number;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  images: string[];
  description: string;
  amenities: string[];
  status: 'pending' | 'approved' | 'rejected' | 'suspended' | 'active' | 'inactive';
  submittedDate: string;
  reviewedDate?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

/**
 * Fetch all listings for admin panel
 */
export const fetchAdminListings = async (): Promise<AdminListing[]> => {
  try {
    console.log('Fetching admin listings...');
    
    const { data: listings, error } = await supabase
      .from('listings')
      .select('*, profiles!listings_user_id_fkey(name, avatar_url)')
      .order('created_at', { ascending: false });

    console.log('Raw admin listings data:', listings);
    console.log('Error if any:', error);

    if (error) {
      console.error('Error fetching listings:', error);
      throw error;
    }

    console.log('Found admin listings:', listings?.length || 0);

    // Transform listings to AdminListing format
    const adminListings: AdminListing[] = listings.map(listing => ({
      id: listing.id,
      hostId: listing.user_id,
      hostName: listing.profiles?.name || 'Unknown Host',
      hostAvatar: listing.profiles?.avatar_url,
      propertyName: listing.title,
      location: listing.location,
      price: parseFloat(listing.price_per_night) || 0,
      propertyType: listing.property_type || 'apartment',
      bedrooms: listing.bedrooms || 1,
      bathrooms: listing.bathrooms || 1,
      maxGuests: listing.max_guests || 2,
      images: listing.images || [],
      description: listing.description,
      amenities: listing.amenities || [],
      status: listing.status,
      submittedDate: new Date(listing.created_at).toISOString().split('T')[0],
      reviewedDate: listing.updated_at ? new Date(listing.updated_at).toISOString().split('T')[0] : undefined,
      reviewedBy: listing.reviewed_by,
      rejectionReason: listing.rejection_reason,
    }));

    console.log('Transformed admin listings:', adminListings);
    return adminListings;
  } catch (error) {
    console.error('Error in fetchAdminListings:', error);
    throw error;
  }
};

/**
 * Approve a listing
 */
export const approveListing = async (listingId: string, adminUserId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('listings')
      .update({
        status: 'active',
        reviewed_by: adminUserId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', listingId);

    if (error) {
      console.error('Error approving listing:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in approveListing:', error);
    throw error;
  }
};

/**
 * Reject a listing
 */
export const rejectListing = async (
  listingId: string, 
  adminUserId: string, 
  rejectionReason: string
): Promise<void> => {
  try {
    const { error } = await supabase
      .from('listings')
      .update({
        status: 'rejected',
        reviewed_by: adminUserId,
        rejection_reason: rejectionReason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', listingId);

    if (error) {
      console.error('Error rejecting listing:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in rejectListing:', error);
    throw error;
  }
};

/**
 * Suspend a listing
 */
export const suspendListing = async (listingId: string, adminUserId: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('listings')
      .update({
        status: 'suspended',
        reviewed_by: adminUserId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', listingId);

    if (error) {
      console.error('Error suspending listing:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in suspendListing:', error);
    throw error;
  }
}; 

/**
 * Approve a listing for testing
 */
export const approveTestListing = async (listingId: string) => {
  try {
    const { error } = await supabase
      .from('listings')
      .update({ status: 'active' })
      .eq('id', listingId);

    if (error) {
      console.error('Error approving listing:', error);
      throw error;
    }

    console.log('Listing approved successfully');
  } catch (error) {
    console.error('Error in approveTestListing:', error);
    throw error;
  }
};

/**
 * Create a test listing for debugging
 */
export const createTestListing = async (userId: string) => {
  try {
    const testListing = {
      user_id: userId,
      title: 'Test Property - Beautiful Apartment',
      description: 'This is a test property created for debugging purposes. It features modern amenities and a great location.',
      location: 'Test City, Test Country',
      price_per_night: 150.00,
      hourly_pricing: {
        fourHours: 50,
        sixHours: 75,
        twelveHours: 120
      },
      images: ['https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=400'],
      amenities: ['WiFi', 'Kitchen', 'Parking', 'Air Conditioning'],
      property_type: 'apartment',
      bedrooms: 2,
      bathrooms: 1,
      max_guests: 4,
      house_rules: {
        checkIn: '3:00 PM',
        checkOut: '11:00 AM',
        maxGuests: 4,
        smokingAllowed: false,
        petsAllowed: true,
        partiesAllowed: false,
        quietHours: '10:00 PM - 8:00 AM',
        additionalRules: ['No smoking', 'Quiet hours must be respected']
      },
      status: 'pending'
    };

    const { data, error } = await supabase
      .from('listings')
      .insert([testListing])
      .select()
      .single();

    if (error) {
      console.error('Error creating test listing:', error);
      throw error;
    }

    console.log('Test listing created successfully:', data);
    return data;
  } catch (error) {
    console.error('Error in createTestListing:', error);
    throw error;
  }
};

/**
 * Create a new listing from host submission
 */
export const createListing = async (listingData: {
  userId: string;
  title: string;
  description: string;
  location: string;
  pricePerNight: number;
  hourlyPricing?: {
    fourHours?: number;
    sixHours?: number;
    twelveHours?: number;
  };
  images: string[];
  amenities: string[];
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  checkInTime: string;
  checkOutTime: string;
  minimumStay?: number;
  maximumStay?: number;
  instantBook?: boolean;
}) => {
  try {
    const listing = {
      user_id: listingData.userId,
      title: listingData.title,
      description: listingData.description,
      location: listingData.location,
      price_per_night: listingData.pricePerNight,
      hourly_pricing: listingData.hourlyPricing || null,
      images: listingData.images,
      amenities: listingData.amenities,
      property_type: listingData.propertyType,
      bedrooms: listingData.bedrooms,
      bathrooms: listingData.bathrooms,
      max_guests: listingData.maxGuests,
      house_rules: {
        checkIn: listingData.checkInTime,
        checkOut: listingData.checkOutTime,
        maxGuests: listingData.maxGuests,
        minimumStay: listingData.minimumStay || 1,
        maximumStay: listingData.maximumStay || 30,
        instantBook: listingData.instantBook || false
      },
      status: 'pending'
    };

    const { data, error } = await supabase
      .from('listings')
      .insert([listing])
      .select()
      .single();

    if (error) {
      console.error('Error creating listing:', error);
      throw error;
    }

    console.log('Listing created successfully:', data);
    return data;
  } catch (error) {
    console.error('Error in createListing:', error);
    throw error;
  }
};

/**
 * Debug function to check all listings in database
 */
export const debugListings = async () => {
  try {
    const { data: listings, error } = await supabase
      .from('listings')
      .select('*, profiles!listings_user_id_fkey(name, avatar_url)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all listings:', error);
      return;
    }

    console.log('All listings in database:', listings);
    console.log('Total listings:', listings?.length || 0);
    
    if (listings && listings.length > 0) {
      const statusCounts = listings.reduce((acc, listing) => {
        acc[listing.status] = (acc[listing.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      console.log('Status counts:', statusCounts);
      
      // Log each listing with its status
      listings.forEach((listing, index) => {
        console.log(`Listing ${index + 1}:`, {
          id: listing.id,
          title: listing.title,
          status: listing.status,
          user_id: listing.user_id,
          profiles: listing.profiles
        });
      });
    }
  } catch (error) {
    console.error('Error in debugListings:', error);
  }
};