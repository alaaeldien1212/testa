import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CircleCheck as CheckCircle, Clock, FileCheck, Shield, ArrowRight } from 'lucide-react-native';

export default function KYCSuccessScreen() {
  const { theme } = useTheme();

  const handleContinue = () => {
    router.replace('/(tabs)/profile');
  };

  const handleViewStatus = () => {
    router.replace('/(tabs)/profile');
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 40,
      alignItems: 'center',
      justifyContent: 'center',
      paddingBottom: 40,
    },
    iconContainer: {
      backgroundColor: '#10B981',
      borderRadius: 50,
      padding: 16,
      marginBottom: 32,
    },
    title: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      textAlign: 'center',
      marginBottom: 16,
      paddingHorizontal: 8,
    },
    subtitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: '#10B981',
      textAlign: 'center',
      marginBottom: 24,
      paddingHorizontal: 8,
    },
    description: {
      fontSize: 15,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: 32,
      paddingHorizontal: 8,
    },
    timelineContainer: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      width: '100%',
      marginBottom: 32,
      maxWidth: 400,
    },
    timelineTitle: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
      textAlign: 'center',
    },
    timelineItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 14,
      paddingRight: 8,
    },
    timelineIcon: {
      marginRight: 12,
      marginTop: 2,
      flexShrink: 0,
    },
    timelineContent: {
      flex: 1,
      minWidth: 0,
    },
    timelineItemTitle: {
      fontSize: 15,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
      flexWrap: 'wrap',
    },
    timelineItemDescription: {
      fontSize: 13,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 18,
      flexWrap: 'wrap',
    },
    timelineTime: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#10B981',
      marginTop: 4,
    },
    infoBox: {
      backgroundColor: '#F0F9FF',
      borderWidth: 1,
      borderColor: '#0EA5E9',
      borderRadius: 12,
      padding: 14,
      width: '100%',
      marginBottom: 32,
      maxWidth: 400,
    },
    infoTitle: {
      fontSize: 15,
      fontFamily: 'Inter-SemiBold',
      color: '#0EA5E9',
      marginBottom: 8,
    },
    infoText: {
      fontSize: 13,
      fontFamily: 'Inter-Regular',
      color: '#0369A1',
      lineHeight: 18,
      flexWrap: 'wrap',
    },
    buttonsContainer: {
      width: '100%',
      gap: 12,
      maxWidth: 400,
      paddingHorizontal: 8,
    },
    primaryButton: {
      backgroundColor: theme.text,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
      minHeight: 50,
    },
    primaryButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    secondaryButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      minHeight: 50,
    },
    secondaryButtonText: {
      color: theme.text,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <CheckCircle size={40} color="#FFFFFF" />
        </View>

        <Text style={styles.title}>Thank You!</Text>
        <Text style={styles.subtitle}>Application Submitted Successfully</Text>
        
        <Text style={styles.description}>
          Your identity verification documents have been submitted and are now under review. 
          Please wait while our team processes your application.
        </Text>

        <View style={styles.timelineContainer}>
          <Text style={styles.timelineTitle}>What happens next?</Text>
          
          <View style={styles.timelineItem}>
            <FileCheck size={20} color="#10B981" style={styles.timelineIcon} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineItemTitle}>Document Review</Text>
              <Text style={styles.timelineItemDescription}>
                Our security team will carefully review your submitted documents
              </Text>
              <Text style={styles.timelineTime}>Within 24 hours</Text>
            </View>
          </View>

          <View style={styles.timelineItem}>
            <Shield size={20} color="#F59E0B" style={styles.timelineIcon} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineItemTitle}>Identity Verification</Text>
              <Text style={styles.timelineItemDescription}>
                We'll verify your identity against official databases
              </Text>
              <Text style={styles.timelineTime}>Processing time varies</Text>
            </View>
          </View>

          <View style={styles.timelineItem}>
            <CheckCircle size={20} color="#6B7280" style={styles.timelineIcon} />
            <View style={styles.timelineContent}>
              <Text style={styles.timelineItemTitle}>Approval & Notification</Text>
              <Text style={styles.timelineItemDescription}>
                You'll receive an email notification with the verification result
              </Text>
              <Text style={styles.timelineTime}>Up to 24 hours</Text>
            </View>
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>📧 Stay Updated</Text>
          <Text style={styles.infoText}>
            We'll send you email updates at each step of the process. 
            You can also check your verification status in your profile settings.
          </Text>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleContinue}>
            <ArrowRight size={16} color={theme.background} />
            <Text style={styles.primaryButtonText}>Continue to Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={handleViewStatus}>
            <Text style={styles.secondaryButtonText}>View Verification Status</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}