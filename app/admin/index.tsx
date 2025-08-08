import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Users, FileCheck, Chrome as Home, DollarSign, TrendingUp, Shield, TriangleAlert as AlertTriangle, MessageCircle, ChartBar as BarChart3, Settings, Bell } from 'lucide-react-native';

export default function AdminDashboardScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();

  // Mock admin stats
  const stats = {
    totalUsers: 1247,
    pendingVerifications: 23,
    pendingListings: 8,
    totalPayouts: 45670,
    monthlyRevenue: 12450,
    activeListings: 156,
  };

  const adminTabs = [
    {
      id: 'users',
      title: 'Users',
      description: 'Manage all platform users',
      icon: Users,
      route: '/admin/users',
      count: stats.totalUsers,
    },
    {
      id: 'verifications',
      title: 'Identity Verification',
      description: 'Review KYC documents',
      icon: FileCheck,
      route: '/admin/verifications',
      count: stats.pendingVerifications,
      urgent: stats.pendingVerifications > 0,
    },
    {
      id: 'listings',
      title: 'Host Listings',
      description: 'Approve or decline listings',
      icon: Home,
      route: '/admin/listings',
      count: stats.pendingListings,
      urgent: stats.pendingListings > 0,
    },
    {
      id: 'payouts',
      title: 'Payouts',
      description: 'Manage host payments',
      icon: DollarSign,
      route: '/admin/payouts',
      count: `$${stats.totalPayouts.toLocaleString()}`,
    },
    {
      id: 'financial',
      title: 'Financial Reports',
      description: 'Revenue and analytics',
      icon: TrendingUp,
      route: '/admin/financial',
      count: `$${stats.monthlyRevenue.toLocaleString()}`,
    },
    {
      id: 'support',
      title: 'Customer Support',
      description: 'Manage support tickets and disputes',
      icon: MessageCircle,
      route: '/admin/support',
      count: 12,
      urgent: true,
    },
    {
      id: 'analytics',
      title: 'Platform Analytics',
      description: 'User behavior and performance metrics',
      icon: BarChart3,
      route: '/admin/analytics',
      count: '98.2%',
    },
    {
      id: 'notifications',
      title: 'Push Notifications',
      description: 'Send custom notifications to all users',
      icon: Bell,
      route: '/admin/notifications',
      count: '',
    },
    {
      id: 'banners',
      title: 'Advertising Banners',
      description: 'Manage promotional banners on the home page',
      icon: BarChart3,
      route: '/admin/banners',
      count: '',
    },
    {
      id: 'settings',
      title: 'Platform Settings',
      description: 'Configure platform rules and policies',
      icon: Settings,
      route: '/admin/settings',
      count: '',
    },
  ];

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
    adminBadge: {
      backgroundColor: '#EF4444',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
      marginLeft: 12,
    },
    adminBadgeText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    statsContainer: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    statsTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
      textAlign: 'center',
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    statItem: {
      flex: 1,
      minWidth: '45%',
      alignItems: 'center',
      backgroundColor: theme.background,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    statNumber: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    tabsContainer: {
      gap: 16,
      paddingBottom: 140,
    },
    tabCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    tabCardUrgent: {
      borderColor: '#EF4444',
      borderWidth: 2,
    },
    tabHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    tabIconContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    tabIcon: {
      marginRight: 12,
    },
    tabTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    tabCount: {
      backgroundColor: theme.text,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
    },
    tabCountUrgent: {
      backgroundColor: '#EF4444',
    },
    tabCountText: {
      color: theme.background,
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
    },
    tabDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
    },
    urgentIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: '#FEF2F2',
      borderRadius: 8,
    },
    urgentText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#EF4444',
      marginLeft: 6,
    },
    accessDenied: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    accessDeniedIcon: {
      marginBottom: 16,
    },
    accessDeniedTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    accessDeniedText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
    },
  });

  // Check if user is admin (you can modify this logic based on your user model)
  const isAdmin = user?.email === 'admin@stayhub.com' || user?.isAdmin;

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Access Denied</Text>
        </View>
        
        <View style={styles.accessDenied}>
          <Shield size={64} color={theme.textSecondary} style={styles.accessDeniedIcon} />
          <Text style={styles.accessDeniedTitle}>Admin Access Required</Text>
          <Text style={styles.accessDeniedText}>
            You don't have permission to access the admin panel. 
            Please contact an administrator if you believe this is an error.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Admin Dashboard</Text>
        <View style={styles.adminBadge}>
          <Text style={styles.adminBadgeText}>ADMIN</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Platform Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.totalUsers.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Users</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.activeListings}</Text>
              <Text style={styles.statLabel}>Active Listings</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>${stats.monthlyRevenue.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Monthly Revenue</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>${stats.totalPayouts.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Payouts</Text>
            </View>
          </View>
        </View>

        <View style={styles.tabsContainer}>
          {adminTabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabCard, tab.urgent && styles.tabCardUrgent]}
                onPress={() => router.push(tab.route)}
              >
                <View style={styles.tabHeader}>
                  <View style={styles.tabIconContainer}>
                    <IconComponent 
                      size={24} 
                      color={tab.urgent ? '#EF4444' : theme.text} 
                      style={styles.tabIcon}
                    />
                    <Text style={styles.tabTitle}>{tab.title}</Text>
                  </View>
                  <View style={[styles.tabCount, tab.urgent && styles.tabCountUrgent]}>
                    <Text style={styles.tabCountText}>{tab.count}</Text>
                  </View>
                </View>
                <Text style={styles.tabDescription}>{tab.description}</Text>
                {tab.urgent && (
                  <View style={styles.urgentIndicator}>
                    <AlertTriangle size={14} color="#EF4444" />
                    <Text style={styles.urgentText}>Requires Attention</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}