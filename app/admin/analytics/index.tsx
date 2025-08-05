import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, TrendingUp, TrendingDown, Users, Eye, Clock, MapPin, Star, Calendar } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface AnalyticsData {
  userGrowth: { month: string; users: number; growth: number }[];
  topLocations: { city: string; bookings: number; revenue: number }[];
  userBehavior: {
    averageSessionTime: string;
    bounceRate: number;
    conversionRate: number;
    repeatBookingRate: number;
  };
  platformHealth: {
    uptime: number;
    responseTime: number;
    errorRate: number;
    satisfaction: number;
  };
}

const mockAnalytics: AnalyticsData = {
  userGrowth: [
    { month: 'Jan', users: 156, growth: 12.5 },
    { month: 'Feb', users: 189, growth: 21.2 },
    { month: 'Mar', users: 234, growth: 23.8 },
    { month: 'Apr', users: 267, growth: 14.1 },
    { month: 'May', users: 312, growth: 16.9 },
    { month: 'Jun', users: 378, growth: 21.2 },
  ],
  topLocations: [
    { city: 'San Francisco, CA', bookings: 89, revenue: 12450 },
    { city: 'New York, NY', bookings: 76, revenue: 9870 },
    { city: 'Los Angeles, CA', bookings: 65, revenue: 8920 },
    { city: 'Miami, FL', bookings: 54, revenue: 7650 },
    { city: 'Austin, TX', bookings: 43, revenue: 5430 },
  ],
  userBehavior: {
    averageSessionTime: '12m 34s',
    bounceRate: 23.4,
    conversionRate: 8.7,
    repeatBookingRate: 34.2,
  },
  platformHealth: {
    uptime: 99.8,
    responseTime: 245,
    errorRate: 0.12,
    satisfaction: 4.6,
  },
};

export default function AdminAnalyticsScreen() {
  const { theme } = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  const periodOptions = [
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'quarter', label: 'This Quarter' },
    { id: 'year', label: 'This Year' },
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
    content: {
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    periodSelector: {
      flexDirection: 'row',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 4,
      marginBottom: 24,
    },
    periodOption: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 8,
    },
    periodOptionActive: {
      backgroundColor: theme.text,
    },
    periodText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    periodTextActive: {
      color: theme.background,
    },
    metricsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
      marginBottom: 24,
    },
    metricCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      flex: 1,
      minWidth: '45%',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    metricHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    metricIcon: {
      padding: 8,
      borderRadius: 12,
      backgroundColor: theme.background,
    },
    metricValue: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    metricLabel: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 8,
    },
    metricChange: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    metricChangeText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 4,
    },
    metricChangePositive: {
      color: '#10B981',
    },
    metricChangeNegative: {
      color: '#EF4444',
    },
    chartSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    chartTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    chartContainer: {
      height: 200,
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    chartBars: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-evenly',
      height: 150,
      width: '100%',
      paddingHorizontal: 20,
    },
    chartBar: {
      backgroundColor: theme.text,
      borderRadius: 4,
      minHeight: 20,
      flex: 1,
      marginHorizontal: 4,
      justifyContent: 'flex-end',
      alignItems: 'center',
      paddingBottom: 4,
    },
    chartBarValue: {
      fontSize: 10,
      fontFamily: 'Inter-SemiBold',
      color: theme.background,
    },
    chartLabels: {
      flexDirection: 'row',
      justifyContent: 'space-evenly',
      marginTop: 12,
      paddingHorizontal: 20,
    },
    chartLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      flex: 1,
    },
    locationsSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    locationItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    locationItemLast: {
      borderBottomWidth: 0,
    },
    locationInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    locationRank: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.text,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    locationRankText: {
      fontSize: 12,
      fontFamily: 'Inter-Bold',
      color: theme.background,
    },
    locationName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      flex: 1,
    },
    locationStats: {
      alignItems: 'flex-end',
    },
    locationBookings: {
      fontSize: 14,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 2,
    },
    locationRevenue: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    behaviorSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 32,
    },
    behaviorGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    behaviorItem: {
      flex: 1,
      minWidth: '45%',
      alignItems: 'center',
      backgroundColor: theme.background,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    behaviorValue: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    behaviorLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
  });

  const maxUsers = Math.max(...mockAnalytics.userGrowth.map(d => d.users));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Platform Analytics</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.periodSelector}>
          {periodOptions.map((option) => {
            const isActive = selectedPeriod === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.periodOption, isActive && styles.periodOptionActive]}
                onPress={() => setSelectedPeriod(option.id as any)}
              >
                <Text style={[styles.periodText, isActive && styles.periodTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={styles.metricIcon}>
                <Eye size={20} color={theme.text} />
              </View>
              <View style={styles.metricChange}>
                <TrendingUp size={12} color="#10B981" />
                <Text style={[styles.metricChangeText, styles.metricChangePositive]}>
                  +{mockAnalytics.userBehavior.conversionRate}%
                </Text>
              </View>
            </View>
            <Text style={styles.metricValue}>{mockAnalytics.userBehavior.conversionRate}%</Text>
            <Text style={styles.metricLabel}>Conversion Rate</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={styles.metricIcon}>
                <Clock size={20} color={theme.text} />
              </View>
            </View>
            <Text style={styles.metricValue}>{mockAnalytics.userBehavior.averageSessionTime}</Text>
            <Text style={styles.metricLabel}>Avg Session Time</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={styles.metricIcon}>
                <TrendingDown size={20} color={theme.text} />
              </View>
              <View style={styles.metricChange}>
                <TrendingDown size={12} color="#10B981" />
                <Text style={[styles.metricChangeText, styles.metricChangePositive]}>
                  -2.1%
                </Text>
              </View>
            </View>
            <Text style={styles.metricValue}>{mockAnalytics.userBehavior.bounceRate}%</Text>
            <Text style={styles.metricLabel}>Bounce Rate</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={styles.metricIcon}>
                <Users size={20} color={theme.text} />
              </View>
              <View style={styles.metricChange}>
                <TrendingUp size={12} color="#10B981" />
                <Text style={[styles.metricChangeText, styles.metricChangePositive]}>
                  +5.3%
                </Text>
              </View>
            </View>
            <Text style={styles.metricValue}>{mockAnalytics.userBehavior.repeatBookingRate}%</Text>
            <Text style={styles.metricLabel}>Repeat Bookings</Text>
          </View>
        </View>

        <View style={styles.chartSection}>
          <Text style={styles.chartTitle}>User Growth Trend</Text>
          <View style={styles.chartContainer}>
            <View style={styles.chartBars}>
              {mockAnalytics.userGrowth.map((data, index) => (
                <View
                  key={index}
                  style={[
                    styles.chartBar,
                    { height: (data.users / maxUsers) * 150 }
                  ]}
                >
                  <Text style={styles.chartBarValue}>
                    {data.users}
                  </Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.chartLabels}>
            {mockAnalytics.userGrowth.map((data, index) => (
              <Text key={index} style={styles.chartLabel}>
                {data.month}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.locationsSection}>
          <Text style={styles.chartTitle}>Top Performing Locations</Text>
          {mockAnalytics.topLocations.map((location, index) => (
            <View 
              key={index} 
              style={[styles.locationItem, index === mockAnalytics.topLocations.length - 1 && styles.locationItemLast]}
            >
              <View style={styles.locationInfo}>
                <View style={styles.locationRank}>
                  <Text style={styles.locationRankText}>{index + 1}</Text>
                </View>
                <Text style={styles.locationName}>{location.city}</Text>
              </View>
              <View style={styles.locationStats}>
                <Text style={styles.locationBookings}>{location.bookings} bookings</Text>
                <Text style={styles.locationRevenue}>${location.revenue.toLocaleString()}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.behaviorSection}>
          <Text style={styles.chartTitle}>Platform Health</Text>
          <View style={styles.behaviorGrid}>
            <View style={styles.behaviorItem}>
              <Text style={styles.behaviorValue}>{mockAnalytics.platformHealth.uptime}%</Text>
              <Text style={styles.behaviorLabel}>Uptime</Text>
            </View>
            <View style={styles.behaviorItem}>
              <Text style={styles.behaviorValue}>{mockAnalytics.platformHealth.responseTime}ms</Text>
              <Text style={styles.behaviorLabel}>Response Time</Text>
            </View>
            <View style={styles.behaviorItem}>
              <Text style={styles.behaviorValue}>{mockAnalytics.platformHealth.errorRate}%</Text>
              <Text style={styles.behaviorLabel}>Error Rate</Text>
            </View>
            <View style={styles.behaviorItem}>
              <Text style={styles.behaviorValue}>{mockAnalytics.platformHealth.satisfaction}★</Text>
              <Text style={styles.behaviorLabel}>User Satisfaction</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}