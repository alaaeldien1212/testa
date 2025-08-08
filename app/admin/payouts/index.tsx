import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Filter, DollarSign, Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Calendar, User } from 'lucide-react-native';

interface Payout {
  id: string;
  hostId: string;
  hostName: string;
  hostAvatar?: string;
  amount: number;
  bookingId: string;
  propertyName: string;
  guestName: string;
  bookingDates: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedDate: string;
  processedDate?: string;
  paymentMethod: string;
  transactionId?: string;
}

const mockPayouts: Payout[] = [
  {
    id: '1',
    hostId: '1',
    hostName: 'Sarah Chen',
    hostAvatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    amount: 240,
    bookingId: 'BK001',
    propertyName: 'Modern Loft in Downtown',
    guestName: 'John Doe',
    bookingDates: 'Mar 15-18, 2024',
    status: 'pending',
    requestedDate: '2024-03-19',
    paymentMethod: 'Bank Transfer',
  },
  {
    id: '2',
    hostId: '2',
    hostName: 'Mike Johnson',
    hostAvatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150',
    amount: 450,
    bookingId: 'BK002',
    propertyName: 'Cozy Beach House',
    guestName: 'Emma Wilson',
    bookingDates: 'Mar 10-13, 2024',
    status: 'processing',
    requestedDate: '2024-03-14',
    paymentMethod: 'PayPal',
  },
  {
    id: '3',
    hostId: '3',
    hostName: 'Emma Wilson',
    hostAvatar: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=150',
    amount: 320,
    bookingId: 'BK003',
    propertyName: 'Mountain Cabin Retreat',
    guestName: 'David Kim',
    bookingDates: 'Mar 05-08, 2024',
    status: 'completed',
    requestedDate: '2024-03-09',
    processedDate: '2024-03-11',
    paymentMethod: 'Bank Transfer',
    transactionId: 'TXN123456',
  },
  {
    id: '4',
    hostId: '4',
    hostName: 'David Kim',
    amount: 180,
    bookingId: 'BK004',
    propertyName: 'Urban Studio Apartment',
    guestName: 'Sarah Chen',
    bookingDates: 'Mar 01-03, 2024',
    status: 'failed',
    requestedDate: '2024-03-04',
    paymentMethod: 'Bank Transfer',
  },
];

export default function AdminPayoutsScreen() {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'processing' | 'completed' | 'failed'>('all');

  const filterOptions = [
    { id: 'all', label: 'All Payouts' },
    { id: 'pending', label: 'Pending' },
    { id: 'processing', label: 'Processing' },
    { id: 'completed', label: 'Completed' },
    { id: 'failed', label: 'Failed' },
  ];

  const filteredPayouts = mockPayouts.filter(payout => {
    const matchesSearch = payout.hostName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payout.propertyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         payout.bookingId.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedFilter === 'all') return matchesSearch;
    return matchesSearch && payout.status === selectedFilter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} color="#10B981" />;
      case 'processing': return <Clock size={16} color="#F59E0B" />;
      case 'pending': return <Clock size={16} color="#6B7280" />;
      case 'failed': return <AlertCircle size={16} color="#EF4444" />;
      default: return <Clock size={16} color={theme.textSecondary} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'processing': return '#F59E0B';
      case 'pending': return '#6B7280';
      case 'failed': return '#EF4444';
      default: return theme.textSecondary;
    }
  };

  const handleApprovePayout = (payoutId: string) => {
    Alert.alert(
      'Approve Payout',
      'Are you sure you want to approve this payout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Approve', 
          onPress: () => Alert.alert('Success', 'Payout has been approved and is now processing.')
        }
      ]
    );
  };

  const handleRejectPayout = (payoutId: string) => {
    Alert.alert(
      'Reject Payout',
      'Are you sure you want to reject this payout? Please provide a reason.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reject', 
          style: 'destructive',
          onPress: () => Alert.alert('Rejected', 'Payout has been rejected. Host will be notified.')
        }
      ]
    );
  };

  const getTotalStats = () => {
    const totalAmount = mockPayouts.reduce((sum, payout) => sum + payout.amount, 0);
    const pendingAmount = mockPayouts.filter(p => p.status === 'pending').reduce((sum, payout) => sum + payout.amount, 0);
    const completedAmount = mockPayouts.filter(p => p.status === 'completed').reduce((sum, payout) => sum + payout.amount, 0);
    const pendingCount = mockPayouts.filter(p => p.status === 'pending').length;
    
    return { totalAmount, pendingAmount, completedAmount, pendingCount };
  };

  const stats = getTotalStats();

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
      fontSize: 18,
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
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 16,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
      marginLeft: 12,
    },
    filterTabs: {
      flexDirection: 'row',
      gap: 12,
      marginBottom: 24,
    },
    filterTab: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    filterTabActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    filterTabText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    filterTabTextActive: {
      color: theme.background,
    },
    payoutsList: {
      gap: 16,
      paddingBottom: 140,
    },
    payoutCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 4,
    },
    payoutHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    hostInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.border,
      marginRight: 12,
    },
    hostDetails: {
      flex: 1,
    },
    hostName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    payoutAmount: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      marginLeft: 12,
    },
    statusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 4,
    },
    payoutDetails: {
      marginBottom: 12,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    detailLabel: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    detailValue: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    payoutActions: {
      flexDirection: 'row',
      gap: 12,
    },
    actionButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    approveButton: {
      backgroundColor: '#10B981',
    },
    rejectButton: {
      backgroundColor: '#EF4444',
    },
    viewButton: {
      backgroundColor: theme.text,
    },
    actionButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 64,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 16,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Payouts Management</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Payout Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>${stats.totalAmount.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Payouts</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>${stats.pendingAmount.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Pending Amount</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>${stats.completedAmount.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.pendingCount}</Text>
              <Text style={styles.statLabel}>Pending Count</Text>
            </View>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color={theme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search payouts..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterTabs}
        >
          {filterOptions.map((option) => {
            const isActive = selectedFilter === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.filterTab, isActive && styles.filterTabActive]}
                onPress={() => setSelectedFilter(option.id as any)}
              >
                <Text style={[styles.filterTabText, isActive && styles.filterTabTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {filteredPayouts.length > 0 ? (
          <View style={styles.payoutsList}>
            {filteredPayouts.map((payout) => (
              <View key={payout.id} style={styles.payoutCard}>
                <View style={styles.payoutHeader}>
                  <View style={styles.hostInfo}>
                    {payout.hostAvatar ? (
                      <Image source={{ uri: payout.hostAvatar }} style={styles.avatar} />
                    ) : (
                      <View style={styles.avatar} />
                    )}
                    <View style={styles.hostDetails}>
                      <Text style={styles.hostName}>{payout.hostName}</Text>
                      <Text style={styles.payoutAmount}>${payout.amount}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(payout.status) }]}>
                    {getStatusIcon(payout.status)}
                    <Text style={styles.statusText}>{payout.status.toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.payoutDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Property</Text>
                    <Text style={styles.detailValue}>{payout.propertyName}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Booking ID</Text>
                    <Text style={styles.detailValue}>{payout.bookingId}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Guest</Text>
                    <Text style={styles.detailValue}>{payout.guestName}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Booking Dates</Text>
                    <Text style={styles.detailValue}>{payout.bookingDates}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Payment Method</Text>
                    <Text style={styles.detailValue}>{payout.paymentMethod}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Requested</Text>
                    <Text style={styles.detailValue}>{new Date(payout.requestedDate).toLocaleDateString()}</Text>
                  </View>
                  {payout.processedDate && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Processed</Text>
                      <Text style={styles.detailValue}>{new Date(payout.processedDate).toLocaleDateString()}</Text>
                    </View>
                  )}
                  {payout.transactionId && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Transaction ID</Text>
                      <Text style={styles.detailValue}>{payout.transactionId}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.payoutActions}>
                  {payout.status === 'pending' ? (
                    <>
                      <TouchableOpacity 
                        style={[styles.actionButton, styles.approveButton]}
                        onPress={() => handleApprovePayout(payout.id)}
                      >
                        <Text style={styles.actionButtonText}>Approve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.actionButton, styles.rejectButton]}
                        onPress={() => handleRejectPayout(payout.id)}
                      >
                        <Text style={styles.actionButtonText}>Reject</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.viewButton]}
                      onPress={() => router.push(`/admin/payouts/${payout.id}`)}
                    >
                      <Text style={styles.actionButtonText}>View Details</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <DollarSign size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>No payouts found matching your criteria</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}