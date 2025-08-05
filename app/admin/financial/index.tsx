import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, TrendingUp, TrendingDown, DollarSign, Users, Calendar, Download, Filter } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface FinancialData {
  totalRevenue: number;
  monthlyRevenue: number;
  totalBookings: number;
  averageBookingValue: number;
  hostPayouts: number;
  platformFees: number;
  refunds: number;
  netProfit: number;
  growthRate: number;
  activeUsers: number;
  newUsers: number;
  repeatCustomers: number;
}

const mockFinancialData: FinancialData = {
  totalRevenue: 125670,
  monthlyRevenue: 12450,
  totalBookings: 342,
  averageBookingValue: 367,
  hostPayouts: 89750,
  platformFees: 18850,
  refunds: 2340,
  netProfit: 15530,
  growthRate: 23.5,
  activeUsers: 1247,
  newUsers: 89,
  repeatCustomers: 156,
};

const monthlyData = [
  { month: 'Jan', revenue: 8500, bookings: 45, profit: 1200 },
  { month: 'Feb', revenue: 9200, bookings: 52, profit: 1350 },
  { month: 'Mar', revenue: 12450, bookings: 68, profit: 1850 },
  { month: 'Apr', revenue: 11800, bookings: 63, profit: 1720 },
  { month: 'May', revenue: 13200, bookings: 72, profit: 1980 },
  { month: 'Jun', revenue: 15600, bookings: 84, profit: 2340 },
];

export default function AdminFinancialScreen() {
  const { theme } = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  const periodOptions = [
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'quarter', label: 'This Quarter' },
    { id: 'year', label: 'This Year' },
  ];

  const handleExportReport = () => {
    // In a real app, this would generate and download a financial report
    alert('Financial report exported successfully!');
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
    exportButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.text,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    exportButtonText: {
      color: theme.background,
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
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
    revenueBreakdown: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    breakdownTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    breakdownItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    breakdownItemLast: {
      borderBottomWidth: 0,
    },
    breakdownLabel: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
    },
    breakdownValue: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    breakdownTotal: {
      backgroundColor: theme.background,
      marginHorizontal: -20,
      marginBottom: -20,
      padding: 20,
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
    },
    userMetrics: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 32,
    },
    userMetricsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    userMetricItem: {
      alignItems: 'center',
    },
    userMetricValue: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    userMetricLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
  });

  const maxRevenue = Math.max(...monthlyData.map(d => d.revenue));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Financial Reports</Text>
        </View>
        <TouchableOpacity style={styles.exportButton} onPress={handleExportReport}>
          <Download size={16} color={theme.background} />
          <Text style={styles.exportButtonText}>Export</Text>
        </TouchableOpacity>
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
                <DollarSign size={20} color={theme.text} />
              </View>
              <View style={styles.metricChange}>
                <TrendingUp size={12} color="#10B981" />
                <Text style={[styles.metricChangeText, styles.metricChangePositive]}>
                  +{mockFinancialData.growthRate}%
                </Text>
              </View>
            </View>
            <Text style={styles.metricValue}>${mockFinancialData.monthlyRevenue.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Monthly Revenue</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={styles.metricIcon}>
                <Calendar size={20} color={theme.text} />
              </View>
            </View>
            <Text style={styles.metricValue}>{mockFinancialData.totalBookings}</Text>
            <Text style={styles.metricLabel}>Total Bookings</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={styles.metricIcon}>
                <TrendingUp size={20} color={theme.text} />
              </View>
            </View>
            <Text style={styles.metricValue}>${mockFinancialData.averageBookingValue}</Text>
            <Text style={styles.metricLabel}>Avg Booking Value</Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <View style={styles.metricIcon}>
                <DollarSign size={20} color={theme.text} />
              </View>
            </View>
            <Text style={styles.metricValue}>${mockFinancialData.netProfit.toLocaleString()}</Text>
            <Text style={styles.metricLabel}>Net Profit</Text>
          </View>
        </View>

        <View style={styles.chartSection}>
          <Text style={styles.chartTitle}>Monthly Revenue Trend</Text>
          <View style={styles.chartContainer}>
            <View style={styles.chartBars}>
              {monthlyData.map((data, index) => (
                <View
                  key={index}
                  style={[
                    styles.chartBar,
                    { height: (data.revenue / maxRevenue) * 150 }
                  ]}
                >
                  <Text style={styles.chartBarValue}>
                    ${(data.revenue / 1000).toFixed(0)}k
                  </Text>
                </View>
              ))}
            </View>
          </View>
          <View style={styles.chartLabels}>
            {monthlyData.map((data, index) => (
              <Text key={index} style={styles.chartLabel}>
                {data.month}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.revenueBreakdown}>
          <Text style={styles.breakdownTitle}>Revenue Breakdown</Text>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Total Revenue</Text>
            <Text style={styles.breakdownValue}>${mockFinancialData.totalRevenue.toLocaleString()}</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Host Payouts</Text>
            <Text style={styles.breakdownValue}>-${mockFinancialData.hostPayouts.toLocaleString()}</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Platform Fees</Text>
            <Text style={styles.breakdownValue}>${mockFinancialData.platformFees.toLocaleString()}</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownLabel}>Refunds</Text>
            <Text style={styles.breakdownValue}>-${mockFinancialData.refunds.toLocaleString()}</Text>
          </View>
          <View style={[styles.breakdownItem, styles.breakdownItemLast, styles.breakdownTotal]}>
            <Text style={[styles.breakdownLabel, { fontFamily: 'Inter-Bold' }]}>Net Profit</Text>
            <Text style={[styles.breakdownValue, { color: '#10B981' }]}>
              ${mockFinancialData.netProfit.toLocaleString()}
            </Text>
          </View>
        </View>

        <View style={styles.userMetrics}>
          <Text style={styles.breakdownTitle}>User Metrics</Text>
          <View style={styles.userMetricsGrid}>
            <View style={styles.userMetricItem}>
              <Text style={styles.userMetricValue}>{mockFinancialData.activeUsers.toLocaleString()}</Text>
              <Text style={styles.userMetricLabel}>Active Users</Text>
            </View>
            <View style={styles.userMetricItem}>
              <Text style={styles.userMetricValue}>{mockFinancialData.newUsers}</Text>
              <Text style={styles.userMetricLabel}>New Users{'\n'}This Month</Text>
            </View>
            <View style={styles.userMetricItem}>
              <Text style={styles.userMetricValue}>{mockFinancialData.repeatCustomers}</Text>
              <Text style={styles.userMetricLabel}>Repeat{'\n'}Customers</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}