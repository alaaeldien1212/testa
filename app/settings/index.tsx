import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image, Platform } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, User, Mail, Lock, Bell, Globe, Moon, Sun, Camera, Upload } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '@/lib/supabase';
import { uploadProfilePicture } from '@/lib/storage';

export default function SettingsScreen() {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);

  // Debug logging
  console.log('SettingsScreen rendered');
  console.log('Current user:', user);
  console.log('User ID:', user?.id);
  console.log('Is user authenticated:', !!user?.id);

  // Simple network connectivity check
  const checkNetworkConnectivity = async (): Promise<boolean> => {
    try {
      const response = await fetch('https://www.google.com', { 
        method: 'HEAD',
        mode: 'no-cors'
      });
      return true;
    } catch (error) {
      console.log('Network connectivity check failed:', error);
      return false;
    }
  };

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: name,
          email: email,
          avatar_url: avatar,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user?.id);

      if (error) {
        throw error;
      }

      Alert.alert('Success', 'Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings. Please try again.');
    }
  };

  const handleChangePassword = () => {
    Alert.alert('Change Password', 'Password change functionality would be implemented here.');
  };

  const handleProfilePictureUpload = () => {
    console.log('Profile picture upload triggered');
    console.log('Current user:', user);
    console.log('Is user authenticated:', !!user?.id);
    
    if (!user?.id) {
      Alert.alert('Error', 'You must be logged in to change your profile picture');
      return;
    }
    
    // Use custom modal for web, Alert for mobile
    if (Platform.OS === 'web') {
      setShowPhotoOptions(true);
    } else {
      Alert.alert(
        'Update Profile Picture',
        'Choose how you want to update your profile picture',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Take Photo', onPress: () => takePhoto() },
          { text: 'Choose from Gallery', onPress: () => pickImage() },
          { text: 'Remove Photo', onPress: () => removePhoto(), style: 'destructive' },
        ]
      );
    }
  };

  const takePhoto = async () => {
    console.log('Take photo function called');
    setIsUploading(true);
    try {
      // Check network connectivity first
      const isConnected = await checkNetworkConnectivity();
      if (!isConnected) {
        Alert.alert(
          'No Internet Connection', 
          'Please check your internet connection and try again.',
          [{ text: 'OK', style: 'default' }]
        );
        setIsUploading(false);
        return;
      }

      console.log('Requesting camera permissions...');
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      console.log('Camera permission status:', status);
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos');
        setIsUploading(false);
        return;
      }

      console.log('Launching camera...');
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log('Camera result:', result);
      if (!result.canceled && result.assets[0]) {
        console.log('Photo captured:', result.assets[0].uri);
        
        console.log('Starting upload to Supabase...');
        // Upload to Supabase storage
        const uploadResult = await uploadProfilePicture(result.assets[0].uri);
        console.log('Upload result:', uploadResult);
        
        setAvatar(uploadResult.url);
        
        console.log('Updating profile in database...');
        // Update profile in database immediately
        await updateProfilePicture(uploadResult.url);
        
        Alert.alert('Success', 'Profile picture updated successfully!');
      } else {
        console.log('Photo capture was cancelled');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      const errorMessage = error instanceof Error ? error.message : 'Please try again.';
      Alert.alert(
        'Upload Failed', 
        `Failed to take photo: ${errorMessage}`,
        [
          { text: 'OK', style: 'default' },
          { text: 'Try Again', onPress: () => takePhoto() }
        ]
      );
    } finally {
      setIsUploading(false);
    }
  };

  const pickImage = async () => {
    console.log('Pick image function called');
    setIsUploading(true);
    try {
      // Check network connectivity first
      const isConnected = await checkNetworkConnectivity();
      if (!isConnected) {
        Alert.alert(
          'No Internet Connection', 
          'Please check your internet connection and try again.',
          [{ text: 'OK', style: 'default' }]
        );
        setIsUploading(false);
        return;
      }

      console.log('Requesting media library permissions...');
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      console.log('Media library permission status:', status);
      
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Media library permission is required to select photos');
        setIsUploading(false);
        return;
      }

      console.log('Launching image library...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log('Image library result:', result);
      if (!result.canceled && result.assets[0]) {
        console.log('Image selected:', result.assets[0].uri);
        
        console.log('Starting upload to Supabase...');
        // Upload to Supabase storage
        const uploadResult = await uploadProfilePicture(result.assets[0].uri);
        console.log('Upload result:', uploadResult);
        
        setAvatar(uploadResult.url);
        
        console.log('Updating profile in database...');
        // Update profile in database immediately
        await updateProfilePicture(uploadResult.url);
        
        Alert.alert('Success', 'Profile picture updated successfully!');
      } else {
        console.log('Image selection was cancelled');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      const errorMessage = error instanceof Error ? error.message : 'Please try again.';
      Alert.alert(
        'Upload Failed', 
        `Failed to select image: ${errorMessage}`,
        [
          { text: 'OK', style: 'default' },
          { text: 'Try Again', onPress: () => pickImage() }
        ]
      );
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = () => {
    Alert.alert(
      'Remove Profile Picture',
      'Are you sure you want to remove your profile picture?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            try {
              setAvatar('');
              await updateProfilePicture('');
              Alert.alert('Success', 'Profile picture removed successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to remove profile picture.');
            }
          }
        }
      ]
    );
  };

  const updateProfilePicture = async (avatarUrl: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user?.id);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error updating profile picture:', error);
      throw new Error('Failed to update profile picture in database');
    }
  };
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
    profileSection: {
      alignItems: 'center',
      marginBottom: 32,
    },
    avatarContainer: {
      position: 'relative',
      marginBottom: 16,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.surface,
      borderWidth: 3,
      borderColor: theme.border,
    },
    avatarPlaceholder: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: theme.surface,
      borderWidth: 3,
      borderColor: theme.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cameraButton: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      backgroundColor: theme.text,
      borderRadius: 20,
      padding: 8,
      borderWidth: 3,
      borderColor: theme.background,
    },
    cameraButtonDisabled: {
      opacity: 0.6,
    },
    changePhotoButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    changePhotoButtonText: {
      color: theme.text,
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
    },
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    inputContainer: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 12,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    settingText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 12,
    },
    toggle: {
      width: 50,
      height: 30,
      borderRadius: 15,
      padding: 2,
      justifyContent: 'center',
    },
    toggleActive: {
      backgroundColor: theme.text,
    },
    toggleInactive: {
      backgroundColor: theme.border,
    },
    toggleCircle: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: theme.background,
    },
    toggleCircleActive: {
      alignSelf: 'flex-end',
    },
    toggleCircleInactive: {
      alignSelf: 'flex-start',
    },
    button: {
      backgroundColor: theme.text,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 24,
    },
    buttonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
    dangerButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#EF4444',
    },
    dangerButtonText: {
      color: '#EF4444',
    },
    modalOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },
    modalContent: {
      backgroundColor: theme.background,
      borderRadius: 16,
      padding: 24,
      margin: 20,
      minWidth: 300,
      maxWidth: 400,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    modalTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    modalSubtitle: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 24,
      textAlign: 'center',
    },
    modalButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.text,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      marginBottom: 12,
    },
    modalButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 12,
    },
    modalButtonDanger: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#EF4444',
    },
    modalButtonTextDanger: {
      color: '#EF4444',
    },
    modalButtonCancel: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
    },
    modalButtonTextCancel: {
      color: theme.text,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Account Settings</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <User size={40} color={theme.textSecondary} />
              </View>
            )}
            <TouchableOpacity 
              style={[styles.cameraButton, isUploading && styles.cameraButtonDisabled]}
              onPress={handleProfilePictureUpload}
              disabled={isUploading}
            >
              <Camera size={16} color={theme.background} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            style={styles.changePhotoButton} 
            onPress={() => {
              console.log('Change Photo button clicked!');
              console.log('User:', user);
              console.log('Is uploading:', isUploading);
              handleProfilePictureUpload();
            }}
            disabled={isUploading}
            activeOpacity={0.7}
          >
            <Text style={styles.changePhotoButtonText}>
              {isUploading ? 'Uploading...' : 'Change Photo'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor={theme.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={toggleTheme}>
            <View style={styles.settingLeft}>
              {isDark ? (
                <Moon size={20} color={theme.text} />
              ) : (
                <Sun size={20} color={theme.text} />
              )}
              <Text style={styles.settingText}>
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </Text>
            </View>
            <View style={[styles.toggle, isDark ? styles.toggleActive : styles.toggleInactive]}>
              <View style={[
                styles.toggleCircle,
                isDark ? styles.toggleCircleActive : styles.toggleCircleInactive
              ]} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem} 
            onPress={() => setNotificationsEnabled(!notificationsEnabled)}
          >
            <View style={styles.settingLeft}>
              <Bell size={20} color={theme.text} />
              <Text style={styles.settingText}>Push Notifications</Text>
            </View>
            <View style={[styles.toggle, notificationsEnabled ? styles.toggleActive : styles.toggleInactive]}>
              <View style={[
                styles.toggleCircle,
                notificationsEnabled ? styles.toggleCircleActive : styles.toggleCircleInactive
              ]} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Globe size={20} color={theme.text} />
              <Text style={styles.settingText}>Language</Text>
            </View>
            <Text style={[styles.settingText, { color: theme.textSecondary }]}>English</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleChangePassword}>
            <View style={styles.settingLeft}>
              <Lock size={20} color={theme.text} />
              <Text style={styles.settingText}>Change Password</Text>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.dangerButton]}>
          <Text style={[styles.buttonText, styles.dangerButtonText]}>Delete Account</Text>
        </TouchableOpacity>
      </ScrollView>
      
      {/* Custom Modal for Web Platform */}
      {Platform.OS === 'web' && showPhotoOptions && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Update Profile Picture</Text>
            <Text style={styles.modalSubtitle}>Choose how you want to update your profile picture</Text>
            
            <TouchableOpacity 
              style={styles.modalButton} 
              onPress={() => {
                setShowPhotoOptions(false);
                takePhoto();
              }}
            >
              <Camera size={20} color={theme.background} />
              <Text style={styles.modalButtonText}>Take Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.modalButton} 
              onPress={() => {
                setShowPhotoOptions(false);
                pickImage();
              }}
            >
              <Upload size={20} color={theme.background} />
              <Text style={styles.modalButtonText}>Choose from Gallery</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.modalButtonDanger]} 
              onPress={() => {
                setShowPhotoOptions(false);
                removePhoto();
              }}
            >
              <Text style={[styles.modalButtonText, styles.modalButtonTextDanger]}>Remove Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.modalButtonCancel]} 
              onPress={() => setShowPhotoOptions(false)}
            >
              <Text style={styles.modalButtonTextCancel}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}