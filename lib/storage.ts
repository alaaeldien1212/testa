import { supabase } from './supabase';

export interface UploadResult {
  url: string;
  path: string;
}

/**
 * Upload a profile picture for the current user
 */
export const uploadProfilePicture = async (uri: string): Promise<UploadResult> => {
  try {
    const user = await supabase.auth.getUser();
    if (!user.data.user) {
      throw new Error('User not authenticated');
    }

    // Create file name with user ID and timestamp
    const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${user.data.user.id}/profile-${Date.now()}.${fileExt}`;

    // Convert URI to blob for upload
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('profile-pictures')
      .upload(fileName, blob, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      throw error;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('profile-pictures')
      .getPublicUrl(data.path);

    return {
      url: urlData.publicUrl,
      path: data.path,
    };
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    throw new Error('Failed to upload profile picture');
  }
};

/**
 * Upload a KYC document for the current user
 */
export const uploadKYCDocument = async (
  uri: string, 
  documentType: 'id_front' | 'id_back' | 'selfie'
): Promise<UploadResult> => {
  try {
    const user = await supabase.auth.getUser();
    if (!user.data.user) {
      throw new Error('User not authenticated');
    }

    // Create file name with user ID and document type
    const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${user.data.user.id}/${documentType}-${Date.now()}.${fileExt}`;

    // Convert URI to blob for upload
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('kyc-documents')
      .upload(fileName, blob, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      throw error;
    }

    // Get signed URL for private access
    const { data: urlData, error: urlError } = await supabase.storage
      .from('kyc-documents')
      .createSignedUrl(data.path, 3600); // 1 hour expiry

    if (urlError) {
      throw urlError;
    }

    return {
      url: urlData.signedUrl,
      path: data.path,
    };
  } catch (error) {
    console.error('Error uploading KYC document:', error);
    throw new Error('Failed to upload KYC document');
  }
};

/**
 * Upload a listing picture for the current user
 */
export const uploadListingPicture = async (uri: string, listingId?: string): Promise<UploadResult> => {
  try {
    const user = await supabase.auth.getUser();
    if (!user.data.user) {
      throw new Error('User not authenticated');
    }

    // Create file name with user ID and optional listing ID
    const fileExt = uri.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = listingId 
      ? `${user.data.user.id}/${listingId}/image-${Date.now()}.${fileExt}`
      : `${user.data.user.id}/listing-${Date.now()}.${fileExt}`;

    // Convert URI to blob for upload
    const response = await fetch(uri);
    const blob = await response.blob();

    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('listing-pictures')
      .upload(fileName, blob, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      throw error;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('listing-pictures')
      .getPublicUrl(data.path);

    return {
      url: urlData.publicUrl,
      path: data.path,
    };
  } catch (error) {
    console.error('Error uploading listing picture:', error);
    throw new Error('Failed to upload listing picture');
  }
};

/**
 * Delete a file from storage
 */
export const deleteStorageFile = async (bucket: string, path: string): Promise<void> => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('Error deleting file:', error);
    throw new Error('Failed to delete file');
  }
};