import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Image } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Send, Bell, Users, MessageCircle, Calendar, DollarSign, Chrome as Home, Flag, CircleHelp as HelpCircle, Clock, CircleCheck as CheckCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';

interface NotificationTemplate {
  id: string;
  title: string;
  message: string;
  type: 'general' | 'booking' | 'payment' | 'property' | 'security';
  icon: any;
}

const notificationTemplates: NotificationTemplate[] = [
  {
    id: 'welcome',
    title: 'Welcome to Stay Hub!',
    message: 'Thank you for joining our community. Start exploring amazing places to stay around the world.',
    type: 'general',
    icon: Home,
  },
  {
    id: 'booking_reminder',
    title: 'Don\'t forget to book!',
    message: 'You have properties in your favorites. Book your next adventure today!',
    type: 'booking',
    icon: Calendar,
  },
  {
    id: 'payment_update',
    title: 'Payment Method Update',
    message: 'Please update your payment method to continue booking properties.',
    type: 'payment',
    icon: DollarSign,
  },
  {
    id: 'new_features',
    title: 'New Features Available!',
    message: 'Check out our latest features including hourly bookings and instant messaging.',
    type: 'general',
    icon: Bell,
  },
  {
    id: 'security_update',
    title: 'Security Update Required',
    message: 'Please update your password for enhanced account security.',
    type: 'security',
    icon: Flag,
  },
];

export default function AdminNotificationsScreen() {
  const { theme } = useTheme();
  const [customTitle, setCustomTitle] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [selectedType, setSelectedType] = useState<'general' | 'booking' | 'payment' | 'property' | 'security'>('general');
  const [sending, setSending] = useState(false);
  const [sentNotifications, setSentNotifications] = useState<any[]>([]);

  const notificationTypes = [
    { id: 'general', label: 'General', icon: Bell },
    { id: 'booking', label: 'Booking', icon: Calendar },
    { id: 'payment', label: 'Payment', icon: DollarSign },
    { id: 'property', label: 'Property', icon: Home },
    { id: 'security', label: 'Security', icon: Flag },
  ];

  const handleSendCustomNotification = async () => {
    if (!customTitle.trim() || !customMessage.trim()) {
      Alert.alert('Error', 'Please fill in both title and message');
      return;
    }

    setSending(true);

    try {
      // Get all users
      const { data: users, error: usersError } = await supabase
        .from('profiles')
        .select('id');

      if (usersError) {
        throw usersError;
      }

      if (!users || users.length === 0) {
        Alert.alert('Error', 'No users found to send notifications to');
        setSending(false);
        return;
      }

      // Create notifications for all users
      const notifications = users.map(user => ({
        user_id: user.id,
        type: selectedType,
        title: customTitle.trim(),
        message: customMessage.trim(),
        data: {
          admin_sent: true,
          sent_at: new Date().toISOString(),
        },
        read: false,
      }));

      // Insert notifications
      const { error: notificationError } = await supabase
        .from('notifications')
        .insert(notifications);

      if (notificationError) {
        throw notificationError;
      }

      // Add to sent notifications list
      const newSentNotification = {
        id: Date.now().toString(),
        title: customTitle.trim(),
        message: customMessage.trim(),
        type: selectedType,
        sentTo: users.length,
        sentAt: new Date().toISOString(),
      };

      setSentNotifications(prev => [newSentNotification, ...prev]);

      Alert.alert(
        'Success! 🎉',
        `Notification sent to ${users.length} users successfully!`,
        [{ text: 'OK' }]
      );

      // Clear form
      setCustomTitle('');
      setCustomMessage('');
      setSelectedType('general');

    } catch (error) {
      console.error('Error sending notification:', error);
      Alert.alert('Error', 'Failed to send notification. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleSendTemplate = async (template: NotificationTemplate) => {
    Alert.alert(
      'Send Template Notification',
      `Send "${template.title}" to all users?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send', 
          onPress: async () => {
            setSending(true);
            try {
              // Get all users
              const { data: users, error: usersError } = await supabase
                .from('profiles')
                .select('id');

              if (usersError) {
                throw usersError;
              }

              if (!users || users.length === 0) {
                Alert.alert('Error', 'No users found');
                setSending(false);
                return;
              }

              // Create notifications for all users
              const notifications = users.map(user => ({
                user_id: user.id,
                type: template.type,
                title: template.title,
                message: template.message,
                data: {
                  admin_sent: true,
                  template_id: template.id,
                  sent_at: new Date().toISOString(),
                },
                read: false,
              }));

              // Insert notifications
              const { error: notificationError } = await supabase
                .from('notifications')
                .insert(notifications);

              if (notificationError) {
                throw notificationError;
              }

              // Add to sent notifications list
              const newSentNotification = {
                id: Date.now().toString(),
                title: template.title,
                message: template.message,
                type: template.type,
                sentTo: users.length,
                sentAt: new Date().toISOString(),
              };

              setSentNotifications(prev => [newSentNotification, ...prev]);

              Alert.alert('Success', `Template notification sent to ${users.length} users!`);
            } catch (error) {
              console.error('Error sending template notification:', error);
              Alert.alert('Error', 'Failed to send notification. Please try again.');
            } finally {
              setSending(false);
            }
          }
        }
      ]
    );
  };

  const getTypeIcon = (type: string) => {
    const typeData = notificationTypes.find(t => t.id === type);
    return typeData ? typeData.icon : Bell;
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'booking': return '#10B981';
      case 'payment': return '#F59E0B';
      case 'property': return '#6366F1';
      case 'security': return '#EF4444';
      default: return theme.text;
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
    inputContainer: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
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
    textArea: {
      minHeight: 100,
      textAlignVertical: 'top',
    },
    typeSelector: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 16,
    },
    typeOption: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 12,
    },
    typeOptionActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    typeOptionText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 6,
      textAlign: 'center',
    },
    typeOptionTextActive: {
      color: theme.background,
    },
    sendButton: {
      backgroundColor: theme.text,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
    sendButtonDisabled: {
      opacity: 0.6,
      backgroundColor: theme.border,
    },
    sendButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    templatesGrid: {
      gap: 12,
    },
    templateCard: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
    },
    templateHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    templateInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    templateTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 12,
    },
    templateType: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    templateTypeText: {
      fontSize: 10,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    templateMessage: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
      marginBottom: 12,
    },
    templateButton: {
      backgroundColor: theme.text,
      paddingVertical: 8,
      paddingHorizontal: 16,
      borderRadius: 8,
      alignItems: 'center',
    },
    templateButtonText: {
      color: theme.background,
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
    },
    sentNotifications: {
      gap: 12,
      paddingBottom: 140,
    },
    sentCard: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 16,
    },
    sentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    sentTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    sentBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#10B981',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    sentBadgeText: {
      fontSize: 10,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 4,
    },
    sentMessage: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
      marginBottom: 12,
    },
    sentMeta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sentMetaText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    sentCount: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 64,
    },
    emptyIcon: {
      marginBottom: 16,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
    },
    warningBox: {
      backgroundColor: '#FEF2F2',
      borderWidth: 1,
      borderColor: '#EF4444',
      borderRadius: 12,
      padding: 16,
      marginBottom: 24,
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
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Push Notifications</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>⚠️ Important Notice</Text>
          <Text style={styles.warningText}>
            Notifications will be sent to ALL users on the platform. Please ensure your message is appropriate and relevant to all users before sending.
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MessageCircle size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Send Custom Notification</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Notification Title *</Text>
            <TextInput
              style={styles.input}
              value={customTitle}
              onChangeText={setCustomTitle}
              placeholder="Enter notification title..."
              placeholderTextColor={theme.textSecondary}
              maxLength={100}
            />
            <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
              {customTitle.length}/100 characters
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Notification Message *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={customMessage}
              onChangeText={setCustomMessage}
              placeholder="Enter your notification message..."
              placeholderTextColor={theme.textSecondary}
              multiline
              maxLength={500}
            />
            <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
              {customMessage.length}/500 characters
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Notification Type</Text>
            <View style={styles.typeSelector}>
              {notificationTypes.map((type) => {
                const isSelected = selectedType === type.id;
                const IconComponent = type.icon;
                
                return (
                  <TouchableOpacity
                    key={type.id}
                    style={[styles.typeOption, isSelected && styles.typeOptionActive]}
                    onPress={() => setSelectedType(type.id as any)}
                  >
                    <IconComponent 
                      size={16} 
                      color={isSelected ? theme.background : theme.text} 
                    />
                    <Text style={[styles.typeOptionText, isSelected && styles.typeOptionTextActive]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.sendButton, (!customTitle.trim() || !customMessage.trim() || sending) && styles.sendButtonDisabled]}
            onPress={handleSendCustomNotification}
            disabled={!customTitle.trim() || !customMessage.trim() || sending}
          >
            <Send size={16} color={theme.background} />
            <Text style={styles.sendButtonText}>
              {sending ? 'Sending...' : 'Send to All Users'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Bell size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Quick Templates</Text>
          </View>

          <View style={styles.templatesGrid}>
            {notificationTemplates.map((template) => {
              const IconComponent = template.icon;
              
              return (
                <View key={template.id} style={styles.templateCard}>
                  <View style={styles.templateHeader}>
                    <View style={styles.templateInfo}>
                      <IconComponent size={20} color={theme.text} />
                      <Text style={styles.templateTitle}>{template.title}</Text>
                    </View>
                    <View style={[styles.templateType, { backgroundColor: getTypeColor(template.type) }]}>
                      <Text style={styles.templateTypeText}>{template.type.toUpperCase()}</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.templateMessage}>{template.message}</Text>
                  
                  <TouchableOpacity 
                    style={styles.templateButton}
                    onPress={() => handleSendTemplate(template)}
                    disabled={sending}
                  >
                    <Text style={styles.templateButtonText}>
                      {sending ? 'Sending...' : 'Send Template'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Clock size={24} color={theme.text} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>Recently Sent ({sentNotifications.length})</Text>
          </View>

          {sentNotifications.length > 0 ? (
            <View style={styles.sentNotifications}>
              {sentNotifications.map((notification) => {
                const TypeIcon = getTypeIcon(notification.type);
                
                return (
                  <View key={notification.id} style={styles.sentCard}>
                    <View style={styles.sentHeader}>
                      <Text style={styles.sentTitle}>{notification.title}</Text>
                      <View style={styles.sentBadge}>
                        <CheckCircle size={12} color="#FFFFFF" />
                        <Text style={styles.sentBadgeText}>SENT</Text>
                      </View>
                    </View>
                    
                    <Text style={styles.sentMessage}>{notification.message}</Text>
                    
                    <View style={styles.sentMeta}>
                      <Text style={styles.sentMetaText}>
                        {new Date(notification.sentAt).toLocaleString()}
                      </Text>
                      <Text style={styles.sentCount}>
                        Sent to {notification.sentTo} users
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Bell size={48} color={theme.textSecondary} style={styles.emptyIcon} />
              <Text style={styles.emptyText}>
                No notifications sent yet.{'\n'}
                Send your first notification above!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}