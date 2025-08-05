import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Modal, Dimensions } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, User, Mail, Phone, MapPin, Calendar, FileCheck, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Clock, ZoomIn, X, Shield, Flag } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface KYCVerificationDetail {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  submittedDate: string;
  status: 'pending' | 'approved' | 'rejected';
  idType: 'passport' | 'drivers_license' | 'national_id';
  personalInfo: {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
    dateOfBirth?: string;
  };
  documents: {
    idFront: string;
    idBack?: string;
    selfie: string;
  };
  reviewedBy?: string;
  reviewedDate?: string;
  rejectionReason?: string;
  notes?: string;
  riskScore?: number;
  verificationChecks: {
    documentQuality: 'pass' | 'fail' | 'pending';
    faceMatch: 'pass' | 'fail' | 'pending';
    addressVerification: 'pass' | 'fail' | 'pending';
    duplicateCheck: 'pass' | 'fail' | 'pending';
  };
}

const mockVerificationDetail: KYCVerificationDetail = {
  id: '1',
  userId: '2',
  userName: 'Sarah Chen',
  userEmail: 'sarah@example.com',
  userAvatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
  submittedDate: '2024-03-15',
  status: 'pending',
  idType: 'drivers_license',
  personalInfo: {
    firstName: 'Sarah',
    lastName: 'Chen',
    phoneNumber: '+1 (555) 123-4567',
    address: '123 Main Street, Apt 4B',
    city: 'San Francisco',
    country: 'United States',
    postalCode: '94102',
    dateOfBirth: '1990-05-15',
  },
  documents: {
    idFront: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=800',
    idBack: 'https://images.pexels.com/photos/6801648/pexels-photo-6801648.jpeg?auto=compress&cs=tinysrgb&w=800',
    selfie: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  riskScore: 85,
  verificationChecks: {
    documentQuality: 'pass',
    faceMatch: 'pass',
    addressVerification: 'pending',
    duplicateCheck: 'pass',
  },
  notes: 'Documents appear clear and authentic. Face match successful.',
};

export default function AdminKYCVerificationDetailScreen() {
  const { id } = useLocalSearchParams();
  const { theme } = useTheme();
  const [selectedTab, setSelectedTab] = useState<'overview' | 'documents' | 'verification'>('overview');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [verification, setVerification] = useState<KYCVerificationDetail>(mockVerificationDetail);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'documents', label: 'Documents' },
    { id: 'verification', label: 'Verification' },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle size={20} color="#10B981" />;
      case 'pending': return <Clock size={20} color="#F59E0B" />;
      case 'rejected': return <AlertCircle size={20} color="#EF4444" />;
      default: return <Clock size={20} color={theme.textSecondary} />;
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

  const getCheckIcon = (status: 'pass' | 'fail' | 'pending') => {
    switch (status) {
      case 'pass': return <CheckCircle size={16} color="#10B981" />;
      case 'fail': return <AlertCircle size={16} color="#EF4444" />;
      case 'pending': return <Clock size={16} color="#F59E0B" />;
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

  const handleApproveVerification = () => {
    Alert.alert(
      'Approve Verification',
      'Are you sure you want to approve this identity verification?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Approve', 
          onPress: () => {
            setVerification(prev => ({ ...prev, status: 'approved', reviewedDate: new Date().toISOString().split('T')[0], reviewedBy: 'Admin' }));
            Alert.alert('Success', 'Identity verification has been approved.');
          }
        }
      ]
    );
  };

  const handleRejectVerification = () => {
    Alert.alert(
      'Reject Verification',
      'Please provide a reason for rejection:',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Poor Image Quality', 
          onPress: () => rejectWithReason('Document image quality is too low to verify')
        },
        { 
          text: 'Document Mismatch', 
          onPress: () => rejectWithReason('Information does not match the provided documents')
        },
        { 
          text: 'Suspicious Activity', 
          onPress: () => rejectWithReason('Suspicious or fraudulent activity detected')
        },
      ]
    );
  };

  const rejectWithReason = (reason: string) => {
    setVerification(prev => ({ 
      ...prev, 
      status: 'rejected', 
      reviewedDate: new Date().toISOString().split('T')[0], 
      reviewedBy: 'Admin',
      rejectionReason: reason
    }));
    Alert.alert('Rejected', 'Identity verification has been rejected. User will be notified.');
  };

  const handleViewDocument = (imageUrl: string) => {
    setSelectedImage(imageUrl);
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
    userHeader: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
      alignItems: 'center',
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.border,
      marginBottom: 16,
    },
    userName: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 4,
    },
    userEmail: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginBottom: 12,
    },
    statusContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
    },
    statusText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 6,
    },
    riskScore: {
      backgroundColor: theme.background,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    riskScoreText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    submissionDate: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    tabsContainer: {
      flexDirection: 'row',
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 4,
      marginBottom: 24,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderRadius: 8,
    },
    tabActive: {
      backgroundColor: theme.text,
    },
    tabText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    tabTextActive: {
      color: theme.background,
    },
    tabContent: {
      marginBottom: 24,
    },
    infoSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    infoGrid: {
      gap: 12,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingVertical: 8,
    },
    infoIcon: {
      marginRight: 12,
      marginTop: 2,
    },
    infoContent: {
      flex: 1,
    },
    infoLabel: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    infoValue: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
    },
    documentsGrid: {
      gap: 16,
    },
    documentCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
    },
    documentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    documentTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    documentImage: {
      width: '100%',
      height: 200,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginBottom: 12,
    },
    viewFullButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 8,
      borderRadius: 8,
    },
    viewFullButtonText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 8,
    },
    verificationChecks: {
      gap: 12,
    },
    checkItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.surface,
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    checkLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    checkLabel: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 12,
    },
    checkStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: theme.background,
    },
    checkStatusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 4,
    },
    notesSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
    },
    notesText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.text,
      lineHeight: 20,
    },
    rejectionSection: {
      backgroundColor: '#FEF2F2',
      borderWidth: 1,
      borderColor: '#EF4444',
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
    },
    rejectionTitle: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: '#EF4444',
      marginBottom: 8,
    },
    rejectionText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: '#EF4444',
      lineHeight: 20,
    },
    adminActions: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 32,
    },
    actionsGrid: {
      flexDirection: 'row',
      gap: 12,
    },
    actionButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: 12,
    },
    approveButton: {
      backgroundColor: '#10B981',
    },
    rejectButton: {
      backgroundColor: '#EF4444',
    },
    actionButtonText: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 8,
    },
    imageModal: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalHeader: {
      position: 'absolute',
      top: 60,
      left: 0,
      right: 0,
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      zIndex: 10,
    },
    modalCloseButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: 20,
      padding: 12,
    },
    fullImage: {
      width: width - 40,
      height: height * 0.7,
      borderRadius: 12,
    },
    imageTitle: {
      position: 'absolute',
      bottom: 100,
      left: 0,
      right: 0,
      textAlign: 'center',
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: '#FFFFFF',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      paddingVertical: 12,
      marginHorizontal: 20,
      borderRadius: 8,
    },
  });

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.infoGrid}>
          <View style={styles.infoRow}>
            <User size={20} color={theme.text} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>
                {verification.personalInfo.firstName} {verification.personalInfo.lastName}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Mail size={20} color={theme.text} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email Address</Text>
              <Text style={styles.infoValue}>{verification.userEmail}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Phone size={20} color={theme.text} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone Number</Text>
              <Text style={styles.infoValue}>{verification.personalInfo.phoneNumber}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <MapPin size={20} color={theme.text} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValue}>
                {verification.personalInfo.address}{'\n'}
                {verification.personalInfo.city}, {verification.personalInfo.postalCode}{'\n'}
                {verification.personalInfo.country}
              </Text>
            </View>
          </View>

          {verification.personalInfo.dateOfBirth && (
            <View style={styles.infoRow}>
              <Calendar size={20} color={theme.text} style={styles.infoIcon} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Date of Birth</Text>
                <Text style={styles.infoValue}>
                  {new Date(verification.personalInfo.dateOfBirth).toLocaleDateString()}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.infoRow}>
            <FileCheck size={20} color={theme.text} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>ID Type</Text>
              <Text style={styles.infoValue}>{getIdTypeLabel(verification.idType)}</Text>
            </View>
          </View>
        </View>
      </View>

      {verification.notes && (
        <View style={styles.notesSection}>
          <Text style={styles.sectionTitle}>Admin Notes</Text>
          <Text style={styles.notesText}>{verification.notes}</Text>
        </View>
      )}

      {verification.rejectionReason && (
        <View style={styles.rejectionSection}>
          <Text style={styles.rejectionTitle}>Rejection Reason</Text>
          <Text style={styles.rejectionText}>{verification.rejectionReason}</Text>
        </View>
      )}
    </View>
  );

  const renderDocumentsTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.documentsGrid}>
        <View style={styles.documentCard}>
          <View style={styles.documentHeader}>
            <Text style={styles.documentTitle}>ID Front ({getIdTypeLabel(verification.idType)})</Text>
            {getStatusIcon(verification.status)}
          </View>
          <TouchableOpacity onPress={() => handleViewDocument(verification.documents.idFront)}>
            <Image source={{ uri: verification.documents.idFront }} style={styles.documentImage} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.viewFullButton}
            onPress={() => handleViewDocument(verification.documents.idFront)}
          >
            <ZoomIn size={16} color={theme.text} />
            <Text style={styles.viewFullButtonText}>View Full Size</Text>
          </TouchableOpacity>
        </View>

        {verification.documents.idBack && (
          <View style={styles.documentCard}>
            <View style={styles.documentHeader}>
              <Text style={styles.documentTitle}>ID Back</Text>
              {getStatusIcon(verification.status)}
            </View>
            <TouchableOpacity onPress={() => handleViewDocument(verification.documents.idBack!)}>
              <Image source={{ uri: verification.documents.idBack }} style={styles.documentImage} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.viewFullButton}
              onPress={() => handleViewDocument(verification.documents.idBack!)}
            >
              <ZoomIn size={16} color={theme.text} />
              <Text style={styles.viewFullButtonText}>View Full Size</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.documentCard}>
          <View style={styles.documentHeader}>
            <Text style={styles.documentTitle}>Selfie Verification</Text>
            {getStatusIcon(verification.status)}
          </View>
          <TouchableOpacity onPress={() => handleViewDocument(verification.documents.selfie)}>
            <Image source={{ uri: verification.documents.selfie }} style={styles.documentImage} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.viewFullButton}
            onPress={() => handleViewDocument(verification.documents.selfie)}
          >
            <ZoomIn size={16} color={theme.text} />
            <Text style={styles.viewFullButtonText}>View Full Size</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderVerificationTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>Verification Checks</Text>
        <View style={styles.verificationChecks}>
          <View style={styles.checkItem}>
            <View style={styles.checkLeft}>
              <FileCheck size={20} color={theme.text} />
              <Text style={styles.checkLabel}>Document Quality</Text>
            </View>
            <View style={styles.checkStatus}>
              {getCheckIcon(verification.verificationChecks.documentQuality)}
              <Text style={[
                styles.checkStatusText,
                { color: verification.verificationChecks.documentQuality === 'pass' ? '#10B981' : 
                         verification.verificationChecks.documentQuality === 'fail' ? '#EF4444' : '#F59E0B' }
              ]}>
                {verification.verificationChecks.documentQuality.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.checkItem}>
            <View style={styles.checkLeft}>
              <User size={20} color={theme.text} />
              <Text style={styles.checkLabel}>Face Match</Text>
            </View>
            <View style={styles.checkStatus}>
              {getCheckIcon(verification.verificationChecks.faceMatch)}
              <Text style={[
                styles.checkStatusText,
                { color: verification.verificationChecks.faceMatch === 'pass' ? '#10B981' : 
                         verification.verificationChecks.faceMatch === 'fail' ? '#EF4444' : '#F59E0B' }
              ]}>
                {verification.verificationChecks.faceMatch.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.checkItem}>
            <View style={styles.checkLeft}>
              <MapPin size={20} color={theme.text} />
              <Text style={styles.checkLabel}>Address Verification</Text>
            </View>
            <View style={styles.checkStatus}>
              {getCheckIcon(verification.verificationChecks.addressVerification)}
              <Text style={[
                styles.checkStatusText,
                { color: verification.verificationChecks.addressVerification === 'pass' ? '#10B981' : 
                         verification.verificationChecks.addressVerification === 'fail' ? '#EF4444' : '#F59E0B' }
              ]}>
                {verification.verificationChecks.addressVerification.toUpperCase()}
              </Text>
            </View>
          </View>

          <View style={styles.checkItem}>
            <View style={styles.checkLeft}>
              <Shield size={20} color={theme.text} />
              <Text style={styles.checkLabel}>Duplicate Check</Text>
            </View>
            <View style={styles.checkStatus}>
              {getCheckIcon(verification.verificationChecks.duplicateCheck)}
              <Text style={[
                styles.checkStatusText,
                { color: verification.verificationChecks.duplicateCheck === 'pass' ? '#10B981' : 
                         verification.verificationChecks.duplicateCheck === 'fail' ? '#EF4444' : '#F59E0B' }
              ]}>
                {verification.verificationChecks.duplicateCheck.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {verification.riskScore && (
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Risk Assessment</Text>
          <View style={styles.infoRow}>
            <Shield size={20} color={theme.text} style={styles.infoIcon} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Risk Score</Text>
              <Text style={[
                styles.infoValue,
                { color: verification.riskScore >= 80 ? '#10B981' : 
                         verification.riskScore >= 60 ? '#F59E0B' : '#EF4444' }
              ]}>
                {verification.riskScore}/100 - {verification.riskScore >= 80 ? 'Low Risk' : 
                                                verification.riskScore >= 60 ? 'Medium Risk' : 'High Risk'}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>KYC Verification Details</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.userHeader}>
          {verification.userAvatar ? (
            <Image source={{ uri: verification.userAvatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar} />
          )}
          <Text style={styles.userName}>{verification.userName}</Text>
          <Text style={styles.userEmail}>{verification.userEmail}</Text>
          
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(verification.status) }]}>
              {getStatusIcon(verification.status)}
              <Text style={styles.statusText}>{verification.status.toUpperCase()}</Text>
            </View>
            {verification.riskScore && (
              <View style={styles.riskScore}>
                <Text style={styles.riskScoreText}>Risk: {verification.riskScore}/100</Text>
              </View>
            )}
          </View>

          <Text style={styles.submissionDate}>
            Submitted {new Date(verification.submittedDate).toLocaleDateString()}
            {verification.reviewedDate && ` • Reviewed ${new Date(verification.reviewedDate).toLocaleDateString()}`}
          </Text>
        </View>

        <View style={styles.tabsContainer}>
          {tabs.map((tab) => {
            const isActive = selectedTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tab, isActive && styles.tabActive]}
                onPress={() => setSelectedTab(tab.id as any)}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedTab === 'overview' && renderOverviewTab()}
        {selectedTab === 'documents' && renderDocumentsTab()}
        {selectedTab === 'verification' && renderVerificationTab()}

        {verification.status === 'pending' && (
          <View style={styles.adminActions}>
            <Text style={styles.sectionTitle}>Admin Actions</Text>
            <View style={styles.actionsGrid}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.approveButton]}
                onPress={handleApproveVerification}
              >
                <CheckCircle size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, styles.rejectButton]}
                onPress={handleRejectVerification}
              >
                <Flag size={16} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={!!selectedImage}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <View style={styles.imageModal}>
          <View style={styles.modalHeader}>
            <View />
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setSelectedImage(null)}
            >
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          {selectedImage && (
            <>
              <Image source={{ uri: selectedImage }} style={styles.fullImage} resizeMode="contain" />
              <Text style={styles.imageTitle}>
                {selectedImage === verification.documents.idFront ? `ID Front (${getIdTypeLabel(verification.idType)})` :
                 selectedImage === verification.documents.idBack ? 'ID Back' :
                 'Selfie Verification'}
              </Text>
            </>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}