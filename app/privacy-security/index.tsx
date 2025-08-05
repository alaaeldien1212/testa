import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Shield, Lock, Eye, EyeOff, Bell, MapPin, User, Trash2, Download, TriangleAlert as AlertTriangle } from 'lucide-react-native';

export default function PrivacySecurityScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Privacy settings
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'private' | 'friends'>('public');
  const [showLocation, setShowLocation] = useState(true);
  const [showBookingHistory, setShowBookingHistory] = useState(false);
  const [allowMessages, setAllowMessages] = useState(true);
  const [dataCollection, setDataCollection] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(true);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert('Error', 'New password must be at least 8 characters long');
      return;
    }

    Alert.alert('Success', 'Your password has been updated successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleDownloadData = () => {
    Alert.alert(
      'Download Your Data',
      'We will prepare a file containing all your personal data and send it to your email within 24 hours.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Request Download', onPress: () => Alert.alert('Success', 'Data download request submitted. Check your email in 24 hours.') }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to permanently delete your account? This action cannot be undone and will remove all your data, bookings, and reviews.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Account', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Final Confirmation',
              'This will permanently delete your account. Type "DELETE" to confirm.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Confirm Delete', style: 'destructive', onPress: () => Alert.alert('Account Deleted', 'Your account has been permanently deleted.') }
              ]
            );
          }
        }
      ]
    );
  };

  const handleEnable2FA = () => {
    if (twoFactorAuth) {
      Alert.alert(
        'Disable Two-Factor Authentication',
        'Are you sure you want to disable 2FA? This will make your account less secure.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Disable', 
            style: 'destructive',
            onPress: () => {
              setTwoFactorAuth(false);
              Alert.alert('Success', 'Two-factor authentication has been disabled.');
            }
          }
        ]
      );
    } else {
      Alert.alert(
        'Enable Two-Factor Authentication',
        'We will send you a verification code to set up 2FA for enhanced security.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Enable', 
            onPress: () => {
              setTwoFactorAuth(true);
              Alert.alert('Success', '2FA setup initiated. Check your email for verification code.');
            }
          }
        ]
      );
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
    section: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    sectionIcon: {
      marginRight: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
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
    passwordContainer: {
      position: 'relative',
    },
    input: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 16,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    passwordToggle: {
      position: 'absolute',
      right: 16,
      top: 16,
    },
    changePasswordButton: {
      backgroundColor: theme.text,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 8,
    },
    changePasswordButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
    settingItem: {
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    settingItemLast: {
      borderBottomWidth: 0,
    },
    settingRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      flex: 1,
      marginRight: 16,
    },
    settingIcon: {
      marginRight: 12,
      marginTop: 2,
    },
    settingTextContainer: {
      flex: 1,
    },
    settingText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    settingDescription: {
      fontSize: 13,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 18,
      flexWrap: 'wrap',
    },
    toggle: {
      width: 50,
      height: 30,
      borderRadius: 15,
      padding: 2,
      justifyContent: 'center',
      flexShrink: 0,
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
    visibilitySection: {
      marginBottom: 16,
    },
    visibilityOptions: {
      gap: 8,
    },
    visibilityOption: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
    },
    visibilityOptionActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    visibilityOptionText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    visibilityOptionTextActive: {
      color: theme.background,
    },
    visibilityDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 16,
    },
    visibilityDescriptionActive: {
      color: theme.background,
    },
    dataSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    dataButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.text,
      paddingVertical: 14,
      borderRadius: 12,
      marginBottom: 12,
    },
    dataButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    dataDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 18,
    },
    twoFactorSection: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
      marginTop: 16,
    },
    twoFactorButton: {
      backgroundColor: twoFactorAuth ? '#EF4444' : '#10B981',
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    twoFactorButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
    twoFactorDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 8,
      lineHeight: 16,
    },
    dangerZone: {
      backgroundColor: '#FEF2F2',
      borderWidth: 1,
      borderColor: '#EF4444',
      borderRadius: 16,
      padding: 20,
      marginBottom: 32,
    },
    dangerHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    dangerTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: '#EF4444',
      marginLeft: 12,
    },
    dangerDescription: {
      fontSize: 13,
      fontFamily: 'Inter-Regular',
      color: '#EF4444',
      lineHeight: 18,
      marginBottom: 16,
    },
    deleteButton: {
      backgroundColor: '#EF4444',
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    deleteButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Privacy & Security</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Password Security */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Lock size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Password & Authentication</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Current Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Enter current password"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry={!showCurrentPassword}
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? (
                  <EyeOff size={20} color={theme.textSecondary} />
                ) : (
                  <Eye size={20} color={theme.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry={!showNewPassword}
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? (
                  <EyeOff size={20} color={theme.textSecondary} />
                ) : (
                  <Eye size={20} color={theme.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm New Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry={!showConfirmPassword}
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} color={theme.textSecondary} />
                ) : (
                  <Eye size={20} color={theme.textSecondary} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.changePasswordButton} onPress={handleChangePassword}>
            <Text style={styles.changePasswordButtonText}>Update Password</Text>
          </TouchableOpacity>

          <View style={styles.twoFactorSection}>
            <TouchableOpacity style={styles.twoFactorButton} onPress={handleEnable2FA}>
              <Text style={styles.twoFactorButtonText}>
                {twoFactorAuth ? 'Disable' : 'Enable'} Two-Factor Authentication
              </Text>
            </TouchableOpacity>
            <Text style={styles.twoFactorDescription}>
              {twoFactorAuth 
                ? 'Two-factor authentication is enabled for enhanced security.'
                : 'Add extra security with 2FA verification.'
              }
            </Text>
          </View>
        </View>

        {/* Privacy Settings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Eye size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Privacy Settings</Text>
          </View>

          <View style={styles.visibilitySection}>
            <Text style={styles.label}>Profile Visibility</Text>
            <View style={styles.visibilityOptions}>
              {[
                { id: 'public', label: 'Public', description: 'Anyone can see your profile' },
                { id: 'private', label: 'Private', description: 'Only you can see your profile' },
                { id: 'friends', label: 'Connections Only', description: 'Only hosts you\'ve booked with' },
              ].map((option) => {
                const isSelected = profileVisibility === option.id;
                return (
                  <TouchableOpacity
                    key={option.id}
                    style={[styles.visibilityOption, isSelected && styles.visibilityOptionActive]}
                    onPress={() => setProfileVisibility(option.id as any)}
                  >
                    <Text style={[styles.visibilityOptionText, isSelected && styles.visibilityOptionTextActive]}>
                      {option.label}
                    </Text>
                    <Text style={[styles.visibilityDescription, isSelected && styles.visibilityDescriptionActive]}>
                      {option.description}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <MapPin size={20} color={theme.text} style={styles.settingIcon} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingText}>Show Location</Text>
                  <Text style={styles.settingDescription}>
                    Allow others to see your general location
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, showLocation ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => setShowLocation(!showLocation)}
              >
                <View style={[
                  styles.toggleCircle,
                  showLocation ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <User size={20} color={theme.text} style={styles.settingIcon} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingText}>Show Booking History</Text>
                  <Text style={styles.settingDescription}>
                    Let hosts see your previous bookings
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, showBookingHistory ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => setShowBookingHistory(!showBookingHistory)}
              >
                <View style={[
                  styles.toggleCircle,
                  showBookingHistory ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.settingItem, styles.settingItemLast]}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <Bell size={20} color={theme.text} style={styles.settingIcon} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingText}>Allow Host Messages</Text>
                  <Text style={styles.settingDescription}>
                    Receive messages from property hosts
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, allowMessages ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => setAllowMessages(!allowMessages)}
              >
                <View style={[
                  styles.toggleCircle,
                  allowMessages ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Data & Marketing */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Shield size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Data & Marketing</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <User size={20} color={theme.text} style={styles.settingIcon} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingText}>Data Collection</Text>
                  <Text style={styles.settingDescription}>
                    Allow usage data collection to improve our service
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, dataCollection ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => setDataCollection(!dataCollection)}
              >
                <View style={[
                  styles.toggleCircle,
                  dataCollection ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.settingItem, styles.settingItemLast]}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <Bell size={20} color={theme.text} style={styles.settingIcon} />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingText}>Marketing Emails</Text>
                  <Text style={styles.settingDescription}>
                    Receive promotional emails and special offers
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, marketingEmails ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => setMarketingEmails(!marketingEmails)}
              >
                <View style={[
                  styles.toggleCircle,
                  marketingEmails ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.dataSection}>
          <View style={styles.sectionHeader}>
            <Download size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Data Management</Text>
          </View>

          <TouchableOpacity style={styles.dataButton} onPress={handleDownloadData}>
            <Download size={16} color={theme.background} />
            <Text style={styles.dataButtonText}>Download My Data</Text>
          </TouchableOpacity>
          <Text style={styles.dataDescription}>
            Request a copy of all your personal data stored on our platform. 
            Includes profile, bookings, messages, and reviews.
          </Text>
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <View style={styles.dangerHeader}>
            <AlertTriangle size={24} color="#EF4444" />
            <Text style={styles.dangerTitle}>Danger Zone</Text>
          </View>
          <Text style={styles.dangerDescription}>
            Once you delete your account, there is no going back. This will permanently 
            delete your profile, bookings, reviews, and all data.
          </Text>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
            <Trash2 size={16} color="#FFFFFF" />
            <Text style={styles.deleteButtonText}>Delete Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}