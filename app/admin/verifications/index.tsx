import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Filter, FileCheck, Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, User, Calendar } from 'lucide-react-native';

interface KYCVerification {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  submittedDate: string;
  status: 'pending' | 'approved' | 'rejected';
  idType: 'passport' | 'drivers_license' | 'national_id';
  documents: {
    idFront: string;
    idBack?: string;
    selfie: string;
  };
  country: string;
  reviewedBy?: string;
  reviewedDate?: string;
  rejectionReason?: string;
}

const mockVerifications: KYCVerification[] = [
  {
    id: '1',
    userId: '2',
    userName: 'Sarah Chen',
    userEmail: 'sarah@example.com',
    userAvatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    submittedDate: '2024-03-15',
    status: 'pending',
    idType: 'drivers_license',
    documents: {
      idFront: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
      idBack: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
      selfie: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    country: 'United States',
  },
  {
    id: '2',
    userId: '4',
    userName: 'Emma Wilson',
    userEmail: 'emma@example.com',
    submittedDate: '2024-03-14',
    status: 'pending',
    idType: 'passport',
    documents: {
      idFront: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
      selfie: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    country: 'Canada',
  },
  {
    id: '3',
    userId: '5',
    userName: 'David Kim',
    userEmail: 'david@example.com',
    submittedDate: '2024-03-10',
    status: 'approved',
    idType: 'national_id',
    documents: {
      idFront: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
      idBack: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
      selfie: 'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    country: 'South Korea',
    reviewedBy: 'Admin',
    reviewedDate: '2024-03-11',
  },
  {
    id: '4',
    userId: '6',
    userName: 'Maria Garcia',
    userEmail: 'maria@example.com',
    submittedDate: '2024-03-08',
    status: 'rejected',
    idType: 'drivers_license',
    documents: {
      idFront: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
      idBack: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=400',
      selfie: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400',
    },
    country: 'Mexico',
    reviewedBy: 'Admin',
    reviewedDate: '2024-03-09',
    rejectionReason: 'Document image quality too low',
  },
];

export default function AdminVerificationsScreen() {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const filterOptions = [
    { id: 'all', label: 'All Verifications' },
    { id: 'pending', label: 'Pending' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Rejected' },
  ];

  const filteredVerifications = mockVerifications.filter(verification => {
    const matchesSearch = verification.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         verification.userEmail.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedFilter === 'all') return matchesSearch;
    return matchesSearch && verification.status === selectedFilter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle size={16} color="#10B981" />;
      case 'pending': return <Clock size={16} color="#F59E0B" />;
      case 'rejected': return <AlertCircle size={16} color="#EF4444" />;
      default: return <Clock size={16} color={theme.textSecondary} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'rejected': return '#EF4444';
      default: return theme.textSecondary;
    }
  };

  const getIdTypeLabel = (idType: string) => {
    switch (idType) {
      case 'drivers_license': return 'Driver\'s License';
      case 'national_id': return 'National ID';
      case 'passport': return 'Passport';
      default: return idType;
    }
  };

  const handleApproveVerification = (verificationId: string) => {
    Alert.alert(
      'Approve Verification',
      'Are you sure you want to approve this identity verification?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Approve', 
          onPress: () => Alert.alert('Success', 'Identity verification has been approved.')
        }
      ]
    );
  };

  const handleRejectVerification = (verificationId: string) => {
    Alert.alert(
      'Reject Verification',
      'Are you sure you want to reject this identity verification? Please provide a reason.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reject', 
          style: 'destructive',
          onPress: () => Alert.alert('Rejected', 'Identity verification has been rejected. User will be notified.')
        }
      ]
    );
  };

  const getStats = () => {
    const total = mockVerifications.length;
    const pending = mockVerifications.filter(v => v.status === 'pending').length;
    const approved = mockVerifications.filter(v => v.status === 'approved').length;
    const rejected = mockVerifications.filter(v => v.status === 'rejected').length;
    
    return { total, pending, approved, rejected };
  };

  const stats = getStats();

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
      justifyContent: 'space-around',
    },
    statItem: {
      alignItems: 'center',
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
    verificationsList: {
      gap: 16,
      paddingBottom: 120,
    },
    verificationCard: {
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
    verificationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.border,
      marginRight: 12,
    },
    userDetails: {
      flex: 1,
    },
    userName: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    userEmail: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 4,
    },
    verificationDetails: {
      marginBottom: 16,
    },
    detailRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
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
    documentsPreview: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 16,
    },
    documentThumb: {
      width: 60,
      height: 40,
      borderRadius: 8,
      backgroundColor: theme.border,
    },
    documentLabel: {
      fontSize: 10,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 4,
    },
    verificationActions: {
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
    rejectionReason: {
      backgroundColor: '#FEF2F2',
      padding: 12,
      borderRadius: 8,
      marginBottom: 12,
    },
    rejectionReasonText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: '#EF4444',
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
        <Text style={styles.title}>Identity Verifications</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Verification Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.pending}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.approved}</Text>
              <Text style={styles.statLabel}>Approved</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.rejected}</Text>
              <Text style={styles.statLabel}>Rejected</Text>
            </View>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color={theme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search verifications..."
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

        {filteredVerifications.length > 0 ? (
          <View style={styles.verificationsList}>
            {filteredVerifications.map((verification) => (
              <View key={verification.id} style={styles.verificationCard}>
                <View style={styles.verificationHeader}>
                  <View style={styles.userInfo}>
                    {verification.userAvatar ? (
                      <Image source={{ uri: verification.userAvatar }} style={styles.avatar} />
                    ) : (
                      <View style={styles.avatar} />
                    )}
                    <View style={styles.userDetails}>
                      <Text style={styles.userName}>{verification.userName}</Text>
                      <Text style={styles.userEmail}>{verification.userEmail}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(verification.status) }]}>
                    {getStatusIcon(verification.status)}
                    <Text style={styles.statusText}>{verification.status.toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.verificationDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>ID Type</Text>
                    <Text style={styles.detailValue}>{getIdTypeLabel(verification.idType)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Country</Text>
                    <Text style={styles.detailValue}>{verification.country}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Submitted</Text>
                    <Text style={styles.detailValue}>{new Date(verification.submittedDate).toLocaleDateString()}</Text>
                  </View>
                  {verification.reviewedDate && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Reviewed</Text>
                      <Text style={styles.detailValue}>{new Date(verification.reviewedDate).toLocaleDateString()}</Text>
                    </View>
                  )}
                </View>

                {verification.rejectionReason && (
                  <View style={styles.rejectionReason}>
                    <Text style={styles.rejectionReasonText}>
                      Rejection Reason: {verification.rejectionReason}
                    </Text>
                  </View>
                )}

                <View style={styles.documentsPreview}>
                  <View>
                    <Image source={{ uri: verification.documents.idFront }} style={styles.documentThumb} />
                    <Text style={styles.documentLabel}>ID Front</Text>
                  </View>
                  {verification.documents.idBack && (
                    <View>
                      <Image source={{ uri: verification.documents.idBack }} style={styles.documentThumb} />
                      <Text style={styles.documentLabel}>ID Back</Text>
                    </View>
                  )}
                  <View>
                    <Image source={{ uri: verification.documents.selfie }} style={styles.documentThumb} />
                    <Text style={styles.documentLabel}>Selfie</Text>
                  </View>
                </View>

                <View style={styles.verificationActions}>
                  {verification.status === 'pending' ? (
                    <>
                      <TouchableOpacity 
                        style={[styles.actionButton, styles.approveButton]}
                        onPress={() => handleApproveVerification(verification.id)}
                      >
                        <Text style={styles.actionButtonText}>Approve</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.actionButton, styles.rejectButton]}
                        onPress={() => handleRejectVerification(verification.id)}
                      >
                        <Text style={styles.actionButtonText}>Reject</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.viewButton]}
                      onPress={() => router.push(`/admin/verifications/${verification.id}`)}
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
            <FileCheck size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>No verifications found matching your criteria</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}