import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, Shield, Chrome as Home, Star, CircleHelp as HelpCircle, LogOut, FileCheck } from 'lucide-react-native';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { user, logout } = useAuth();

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
      marginBottom: 32,
    },
    logoutText: {
      color: theme.text,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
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
      </ScrollView>
    </SafeAreaView>
  );
}