import { supabase } from './supabase';
import { Platform } from 'react-native';

export interface UploadResult {
  url: string;
  path: string;
}

/**
 * Helper function to get blob and file extension from URI
 */
const getBlobAndExtension = async (uri: string): Promise<{ blob: Blob; extension: string }> => {
  try {
    console.log('Processing URI:', uri);
    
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
      // Handle file URI - simplified approach
      console.log('Fetching file from URI...');
      
      // Use a simpler approach that works better on Android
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
      
      console.log('File processed successfully');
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
    console.log('uploadProfilePicture called with URI:', uri);
    
    const user = await supabase.auth.getUser();
    console.log('Supabase user:', user);
    
    if (!user.data.user) {
      throw new Error('User not authenticated');
    }

    console.log('User authenticated, processing image...');
    
    // For Android/Expo Go, use base64 approach which is more reliable
    let base64Data: string;
    let extension: string;
    
    if (Platform.OS === 'android') {
      console.log('Using Android-compatible base64 approach...');
      
      // Convert image to base64 for Android
      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Convert to base64
      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      base64Data = btoa(binary);
      
      // Extract extension from URI
      extension = uri.split('.').pop()?.toLowerCase() || 'jpg';
      if (!['jpg', 'jpeg', 'png', 'webp'].includes(extension)) {
        extension = 'jpg';
      }
      
      console.log('Android base64 conversion successful');
    } else {
      // For web/iOS, use standard blob approach
      const result = await getBlobAndExtension(uri);
      const blob = result.blob;
      extension = result.extension;
      
      // Convert blob to base64
      const arrayBuffer = await blob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      base64Data = btoa(binary);
    }
    
    console.log('Image processed, extension:', extension);

    // Create file name with user ID and timestamp
    const fileName = `${user.data.user.id}/profile-${Date.now()}.${extension}`;
    console.log('File name:', fileName);

    console.log('Uploading to Supabase storage...');
    
    // Test Supabase connection first
    try {
      console.log('Testing Supabase connection...');
      const { data: testData, error: testError } = await supabase.storage
        .from('profile-pictures')
        .list('', { limit: 1 });
      
      if (testError) {
        console.error('Supabase storage test failed:', testError);
        throw new Error(`Storage access failed: ${testError.message}`);
      }
      console.log('Supabase storage connection successful');
    } catch (testErr) {
      console.error('Supabase connection test failed:', testErr);
      throw new Error('Cannot access Supabase storage. Please check your connection.');
    }
    
    // Upload using base64 data
    const { data, error } = await supabase.storage
      .from('profile-pictures')
      .upload(fileName, decode(base64Data), {
        contentType: `image/${extension}`,
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.error('Upload failed:', error);
      throw error;
    }

    console.log('Upload successful, getting public URL...');
    // Get public URL
    const { data: urlData } = supabase.storage
      .from('profile-pictures')
      .getPublicUrl(data.path);

    console.log('Public URL:', urlData.publicUrl);
    return {
      url: urlData.publicUrl,
      path: data.path,
    };
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    
    // Provide more specific error messages
    if (error.message?.includes('Network request failed')) {
      throw new Error('Network connection failed. Please check your internet connection and try again.');
    } else if (error.message?.includes('timeout')) {
      throw new Error('Upload timed out. Please try again.');
    } else {
      throw new Error(`Failed to upload profile picture: ${error.message || 'Unknown error'}`);
    }
  }
};

// Helper function to decode base64
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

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

    // For Android/Expo Go, use base64 approach which is more reliable
    let base64Data: string;
    let extension: string;
    
    if (Platform.OS === 'android') {
      console.log('Using Android-compatible base64 approach for KYC...');
      
      // Convert image to base64 for Android
      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Convert to base64
      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      base64Data = btoa(binary);
      
      // Extract extension from URI
      extension = uri.split('.').pop()?.toLowerCase() || 'jpg';
      if (!['jpg', 'jpeg', 'png', 'webp'].includes(extension)) {
        extension = 'jpg';
      }
      
      console.log('Android KYC base64 conversion successful');
    } else {
      // For web/iOS, use standard blob approach
      const result = await getBlobAndExtension(uri);
      const blob = result.blob;
      extension = result.extension;
      
      // Convert blob to base64
      const arrayBuffer = await blob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      base64Data = btoa(binary);
    }

    // Create file name with user ID and document type
    const timestamp = Date.now();
    const fileName = `${user.data.user.id}/${documentType}_${timestamp}.${extension}`;

    console.log('Uploading KYC document:', {
      fileName,
      documentType,
      extension
    });

    // Upload using base64 data
    const { data, error } = await supabase.storage
      .from('kyc-documents')
      .upload(fileName, decode(base64Data), {
        contentType: `image/${extension}`,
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

    // For Android/Expo Go, use base64 approach which is more reliable
    let base64Data: string;
    let extension: string;
    
    if (Platform.OS === 'android') {
      console.log('Using Android-compatible base64 approach for listing...');
      
      // Convert image to base64 for Android
      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      // Convert to base64
      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      base64Data = btoa(binary);
      
      // Extract extension from URI
      extension = uri.split('.').pop()?.toLowerCase() || 'jpg';
      if (!['jpg', 'jpeg', 'png', 'webp'].includes(extension)) {
        extension = 'jpg';
      }
      
      console.log('Android listing base64 conversion successful');
    } else {
      // For web/iOS, use standard blob approach
      const result = await getBlobAndExtension(uri);
      const blob = result.blob;
      extension = result.extension;
      
      // Convert blob to base64
      const arrayBuffer = await blob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      base64Data = btoa(binary);
    }

    // Create file name with user ID and optional listing ID
    const fileName = listingId 
      ? `${user.data.user.id}/${listingId}/image-${Date.now()}.${extension}`
      : `${user.data.user.id}/listing-${Date.now()}.${extension}`;

    // Upload using base64 data
    const { data, error } = await supabase.storage
      .from('listing-pictures')
      .upload(fileName, decode(base64Data), {
        contentType: `image/${extension}`,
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