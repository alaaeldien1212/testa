import { supabase } from './supabase';

export interface UploadResult {
  url: string;
  path: string;
}

/**
 * Helper function to get blob and file extension from URI
 */
const getBlobAndExtension = async (uri: string): Promise<{ blob: Blob; extension: string }> => {
  try {
    // Check if it's a data URI (base64)
    if (uri.startsWith('data:')) {
      const [header, base64Data] = uri.split(',');
      const mimeType = header.match(/data:([^;]+)/)?.[1] || 'image/jpeg';
      
      // Extract extension from MIME type
      let extension = 'jpg';
      if (mimeType.includes('png')) extension = 'png';
      else if (mimeType.includes('webp')) extension = 'webp';
      else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) extension = 'jpg';
      
      // Convert base64 to blob
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      
      return { blob, extension };
    } else {
      // Handle file URI
      const response = await fetch(uri);
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.status} ${response.statusText}`);
      }
      const blob = await response.blob();
      
      // Extract extension from URI
      let extension = uri.split('.').pop()?.toLowerCase() || 'jpg';
      
      // Validate extension
      if (!['jpg', 'jpeg', 'png', 'webp'].includes(extension)) {
        extension = 'jpg'; // Default to jpg for unknown extensions
      }
      
      return { blob, extension };
    }
  } catch (error) {
    console.error('Error processing URI:', error);
    throw new Error('Failed to process image URI');
  }
};

/**
 * Upload a profile picture for the current user
 */
export const uploadProfilePicture = async (uri: string): Promise<UploadResult> => {
  try {
    const user = await supabase.auth.getUser();
    if (!user.data.user) {
      throw new Error('User not authenticated');
    }

    // Get blob and extension from URI
    const { blob, extension } = await getBlobAndExtension(uri);

    // Create file name with user ID and timestamp
    const fileName = `${user.data.user.id}/profile-${Date.now()}.${extension}`;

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

    // Get blob and extension from URI
    const { blob, extension } = await getBlobAndExtension(uri);

    // Create file name with user ID and document type
    const timestamp = Date.now();
    const fileName = `${user.data.user.id}/${documentType}_${timestamp}.${extension}`;

    console.log('Uploading KYC document:', {
      fileName,
      blobSize: blob.size,
      blobType: blob.type,
      documentType
    });

    // Upload to Supabase storage
    const { data, error } = await supabase.storage
      .from('kyc-documents')
      .upload(fileName, blob, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.error('Supabase storage error:', error);
      throw error;
    }

    console.log('Upload successful:', data);

    // Get public URL for KYC documents (they will be protected by RLS)
    const { data: urlData } = supabase.storage
      .from('kyc-documents')
      .getPublicUrl(data.path);

    console.log('Public URL generated:', urlData.publicUrl);

    return {
      url: urlData.publicUrl,
      path: data.path,
    };
  } catch (error) {
    console.error('Error uploading KYC document:', error);
    throw new Error(`Failed to upload KYC document: ${error.message || 'Unknown error'}`);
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

    // Get blob and extension from URI
    const { blob, extension } = await getBlobAndExtension(uri);

    // Create file name with user ID and optional listing ID
    const fileName = listingId 
      ? `${user.data.user.id}/${listingId}/image-${Date.now()}.${extension}`
      : `${user.data.user.id}/listing-${Date.now()}.${extension}`;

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