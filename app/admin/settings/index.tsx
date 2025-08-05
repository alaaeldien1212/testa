import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Settings, DollarSign, Clock, Users, Shield, Bell, Globe, FileText, Save } from 'lucide-react-native';

interface PlatformSettings {
  commission: {
    hostCommission: number;
    guestServiceFee: number;
    paymentProcessingFee: number;
  };
  booking: {
    minimumBookingHours: number;
    maximumBookingDays: number;
    cancellationWindow: number;
    instantBookDefault: boolean;
  };
  verification: {
    requireKYCForHosts: boolean;
    requireKYCForGuests: boolean;
    autoApproveListings: boolean;
    maxListingsPerHost: number;
  };
  platform: {
    maintenanceMode: boolean;
    allowNewRegistrations: boolean;
    requireEmailVerification: boolean;
    maxGuestsPerBooking: number;
  };
}

export default function AdminSettingsScreen() {
  const { theme } = useTheme();
  const [settings, setSettings] = useState<PlatformSettings>({
    commission: {
      hostCommission: 3.0,
      guestServiceFee: 12.0,
      paymentProcessingFee: 2.9,
    },
    booking: {
      minimumBookingHours: 4,
      maximumBookingDays: 30,
      cancellationWindow: 24,
      instantBookDefault: false,
    },
    verification: {
      requireKYCForHosts: true,
      requireKYCForGuests: false,
      autoApproveListings: false,
      maxListingsPerHost: 10,
    },
    platform: {
      maintenanceMode: false,
      allowNewRegistrations: true,
      requireEmailVerification: true,
      maxGuestsPerBooking: 16,
    },
  });

  const handleSaveSettings = () => {
    Alert.alert('Success', 'Platform settings have been updated successfully!');
  };

  const updateCommissionSetting = (key: keyof typeof settings.commission, value: string) => {
    const numValue = parseFloat(value) || 0;
    setSettings(prev => ({
      ...prev,
      commission: { ...prev.commission, [key]: numValue }
    }));
  };

  const updateBookingSetting = (key: keyof typeof settings.booking, value: string | boolean) => {
    setSettings(prev => ({
      ...prev,
      booking: { ...prev.booking, [key]: value }
    }));
  };

  const updateVerificationSetting = (key: keyof typeof settings.verification, value: string | boolean) => {
    setSettings(prev => ({
      ...prev,
      verification: { ...prev.verification, [key]: value }
    }));
  };

  const updatePlatformSetting = (key: keyof typeof settings.platform, value: string | boolean) => {
    setSettings(prev => ({
      ...prev,
      platform: { ...prev.platform, [key]: value }
    }));
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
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
    saveButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    saveButtonText: {
      color: theme.background,
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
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
      marginBottom: 16,
    },
    sectionIcon: {
      marginRight: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    settingItem: {
      marginBottom: 16,
    },
    settingLabel: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 8,
    },
    settingDescription: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    inputSuffix: {
      position: 'absolute',
      right: 16,
      top: 12,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    toggleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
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
    warningSection: {
      backgroundColor: '#FEF2F2',
      borderWidth: 1,
      borderColor: '#EF4444',
      borderRadius: 16,
      padding: 20,
      marginBottom: 32,
    },
    warningTitle: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: '#EF4444',
      marginBottom: 8,
    },
    warningText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: '#EF4444',
      lineHeight: 20,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Platform Settings</Text>
        </View>
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveSettings}>
          <Save size={16} color={theme.background} />
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <DollarSign size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Commission & Fees</Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Host Commission (%)</Text>
            <Text style={styles.settingDescription}>Percentage taken from host earnings</Text>
            <View style={{ position: 'relative' }}>
              <TextInput
                style={styles.input}
                value={settings.commission.hostCommission.toString()}
                onChangeText={(value) => updateCommissionSetting('hostCommission', value)}
                keyboardType="decimal-pad"
                placeholder="3.0"
                placeholderTextColor={theme.textSecondary}
              />
              <Text style={styles.inputSuffix}>%</Text>
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Guest Service Fee (%)</Text>
            <Text style={styles.settingDescription}>Service fee charged to guests</Text>
            <View style={{ position: 'relative' }}>
              <TextInput
                style={styles.input}
                value={settings.commission.guestServiceFee.toString()}
                onChangeText={(value) => updateCommissionSetting('guestServiceFee', value)}
                keyboardType="decimal-pad"
                placeholder="12.0"
                placeholderTextColor={theme.textSecondary}
              />
              <Text style={styles.inputSuffix}>%</Text>
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Payment Processing Fee (%)</Text>
            <Text style={styles.settingDescription}>Fee for payment processing</Text>
            <View style={{ position: 'relative' }}>
              <TextInput
                style={styles.input}
                value={settings.commission.paymentProcessingFee.toString()}
                onChangeText={(value) => updateCommissionSetting('paymentProcessingFee', value)}
                keyboardType="decimal-pad"
                placeholder="2.9"
                placeholderTextColor={theme.textSecondary}
              />
              <Text style={styles.inputSuffix}>%</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Clock size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Booking Rules</Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Minimum Booking Hours</Text>
            <Text style={styles.settingDescription}>Minimum hours for a booking</Text>
            <TextInput
              style={styles.input}
              value={settings.booking.minimumBookingHours.toString()}
              onChangeText={(value) => updateBookingSetting('minimumBookingHours', value)}
              keyboardType="numeric"
              placeholder="4"
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Maximum Booking Days</Text>
            <Text style={styles.settingDescription}>Maximum days for a single booking</Text>
            <TextInput
              style={styles.input}
              value={settings.booking.maximumBookingDays.toString()}
              onChangeText={(value) => updateBookingSetting('maximumBookingDays', value)}
              keyboardType="numeric"
              placeholder="30"
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Cancellation Window (hours)</Text>
            <Text style={styles.settingDescription}>Hours before check-in to allow free cancellation</Text>
            <TextInput
              style={styles.input}
              value={settings.booking.cancellationWindow.toString()}
              onChangeText={(value) => updateBookingSetting('cancellationWindow', value)}
              keyboardType="numeric"
              placeholder="24"
              placeholderTextColor={theme.textSecondary}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.toggleContainer}>
              <View>
                <Text style={styles.settingLabel}>Instant Book Default</Text>
                <Text style={styles.settingDescription}>Enable instant book by default for new listings</Text>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, settings.booking.instantBookDefault ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => updateBookingSetting('instantBookDefault', !settings.booking.instantBookDefault)}
              >
                <View style={[
                  styles.toggleCircle,
                  settings.booking.instantBookDefault ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Shield size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Verification & Security</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.toggleContainer}>
              <View>
                <Text style={styles.settingLabel}>Require KYC for Hosts</Text>
                <Text style={styles.settingDescription}>Hosts must complete identity verification</Text>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, settings.verification.requireKYCForHosts ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => updateVerificationSetting('requireKYCForHosts', !settings.verification.requireKYCForHosts)}
              >
                <View style={[
                  styles.toggleCircle,
                  settings.verification.requireKYCForHosts ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.toggleContainer}>
              <View>
                <Text style={styles.settingLabel}>Require KYC for Guests</Text>
                <Text style={styles.settingDescription}>Guests must verify identity to book</Text>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, settings.verification.requireKYCForGuests ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => updateVerificationSetting('requireKYCForGuests', !settings.verification.requireKYCForGuests)}
              >
                <View style={[
                  styles.toggleCircle,
                  settings.verification.requireKYCForGuests ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.toggleContainer}>
              <View>
                <Text style={styles.settingLabel}>Auto-approve Listings</Text>
                <Text style={styles.settingDescription}>Automatically approve new property listings</Text>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, settings.verification.autoApproveListings ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => updateVerificationSetting('autoApproveListings', !settings.verification.autoApproveListings)}
              >
                <View style={[
                  styles.toggleCircle,
                  settings.verification.autoApproveListings ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Max Listings per Host</Text>
            <Text style={styles.settingDescription}>Maximum properties a host can list</Text>
            <TextInput
              style={styles.input}
              value={settings.verification.maxListingsPerHost.toString()}
              onChangeText={(value) => updateVerificationSetting('maxListingsPerHost', value)}
              keyboardType="numeric"
              placeholder="10"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Globe size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Platform Controls</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.toggleContainer}>
              <View>
                <Text style={styles.settingLabel}>Allow New Registrations</Text>
                <Text style={styles.settingDescription}>Allow new users to create accounts</Text>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, settings.platform.allowNewRegistrations ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => updatePlatformSetting('allowNewRegistrations', !settings.platform.allowNewRegistrations)}
              >
                <View style={[
                  styles.toggleCircle,
                  settings.platform.allowNewRegistrations ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.toggleContainer}>
              <View>
                <Text style={styles.settingLabel}>Require Email Verification</Text>
                <Text style={styles.settingDescription}>Users must verify email before using platform</Text>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, settings.platform.requireEmailVerification ? styles.toggleActive : styles.toggleInactive]}
                onPress={() => updatePlatformSetting('requireEmailVerification', !settings.platform.requireEmailVerification)}
              >
                <View style={[
                  styles.toggleCircle,
                  settings.platform.requireEmailVerification ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Max Guests per Booking</Text>
            <Text style={styles.settingDescription}>Maximum guests allowed in a single booking</Text>
            <TextInput
              style={styles.input}
              value={settings.platform.maxGuestsPerBooking.toString()}
              onChangeText={(value) => updatePlatformSetting('maxGuestsPerBooking', value)}
              keyboardType="numeric"
              placeholder="16"
              placeholderTextColor={theme.textSecondary}
            />
          </View>
        </View>

        {settings.platform.maintenanceMode && (
          <View style={styles.warningSection}>
            <Text style={styles.warningTitle}>⚠️ Maintenance Mode Active</Text>
            <Text style={styles.warningText}>
              The platform is currently in maintenance mode. Users cannot make new bookings or access most features.
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Bell size={24} color="#EF4444" style={styles.sectionIcon} />
            <Text style={[styles.sectionTitle, { color: '#EF4444' }]}>Danger Zone</Text>
          </View>

          <View style={styles.settingItem}>
            <View style={styles.toggleContainer}>
              <View>
                <Text style={[styles.settingLabel, { color: '#EF4444' }]}>Maintenance Mode</Text>
                <Text style={styles.settingDescription}>Disable platform for maintenance (users cannot book)</Text>
              </View>
              <TouchableOpacity 
                style={[styles.toggle, settings.platform.maintenanceMode ? { backgroundColor: '#EF4444' } : styles.toggleInactive]}
                onPress={() => {
                  if (!settings.platform.maintenanceMode) {
                    Alert.alert(
                      'Enable Maintenance Mode',
                      'This will prevent users from making bookings. Are you sure?',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { 
                          text: 'Enable', 
                          style: 'destructive',
                          onPress: () => updatePlatformSetting('maintenanceMode', true)
                        }
                      ]
                    );
                  } else {
                    updatePlatformSetting('maintenanceMode', false);
                  }
                }}
              >
                <View style={[
                  styles.toggleCircle,
                  settings.platform.maintenanceMode ? styles.toggleCircleActive : styles.toggleCircleInactive
                ]} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}