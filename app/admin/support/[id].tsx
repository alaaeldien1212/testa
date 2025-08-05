import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Image, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Send, Clock, CircleCheck as CheckCircle, User, Calendar, DollarSign, Chrome as Home, Flag, MessageSquare, CircleAlert as AlertCircle, UserCheck, Ban } from 'lucide-react-native';

interface TicketMessage {
  id: string;
  text: string;
  timestamp: string;
  isFromUser: boolean;
  senderName: string;
  senderRole: 'user' | 'admin' | 'support';
}

interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  userEmail: string;
  subject: string;
  category: 'booking' | 'payment' | 'property' | 'account' | 'dispute' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  description: string;
  createdDate: string;
  lastUpdated: string;
  assignedTo?: string;
  messages: TicketMessage[];
}

const mockTicket: SupportTicket = {
  id: '1',
  userId: '1',
  userName: 'John Doe',
  userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
  userEmail: 'john@example.com',
  subject: 'Payment not processed for booking',
  category: 'payment',
  priority: 'high',
  status: 'open',
  description: 'My payment was charged but booking shows as unpaid. Transaction ID: TXN789456123',
  createdDate: '2024-03-15',
  lastUpdated: '2024-03-15',
  assignedTo: undefined,
  messages: [
    {
      id: '1',
      text: 'Hello! I have an issue with my recent booking payment. The money was charged from my card but the booking still shows as unpaid.',
      timestamp: '2024-03-15 10:30 AM',
      isFromUser: true,
      senderName: 'John Doe',
      senderRole: 'user',
    },
    {
      id: '2',
      text: 'Hi John! Thank you for contacting us. I can see your booking and I\'m looking into the payment issue right now. Can you please provide the last 4 digits of the card you used?',
      timestamp: '2024-03-15 11:15 AM',
      isFromUser: false,
      senderName: 'Support Team',
      senderRole: 'support',
    },
    {
      id: '3',
      text: 'Sure! The last 4 digits are 1234. The transaction ID from my bank is TXN789456123.',
      timestamp: '2024-03-15 11:45 AM',
      isFromUser: true,
      senderName: 'John Doe',
      senderRole: 'user',
    },
  ],
};

export default function AdminSupportTicketScreen() {
  const { id } = useLocalSearchParams();
  const { theme } = useTheme();
  const [message, setMessage] = useState('');
  const [ticket, setTicket] = useState<SupportTicket>(mockTicket);
  const [messages, setMessages] = useState<TicketMessage[]>(mockTicket.messages);

  const sendMessage = () => {
    if (message.trim()) {
      const newMessage: TicketMessage = {
        id: Date.now().toString(),
        text: message.trim(),
        timestamp: new Date().toLocaleString(),
        isFromUser: false,
        senderName: 'Admin',
        senderRole: 'admin',
      };
      setMessages(prev => [...prev, newMessage]);
      setMessage('');
    }
  };

  const handleAssignToSelf = () => {
    setTicket(prev => ({ ...prev, assignedTo: 'Admin', status: 'in_progress' }));
    Alert.alert('Success', 'Ticket has been assigned to you and marked as in progress.');
  };

  const handleResolveTicket = () => {
    Alert.alert(
      'Resolve Ticket',
      'Are you sure you want to mark this ticket as resolved?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Resolve', 
          onPress: () => {
            setTicket(prev => ({ ...prev, status: 'resolved' }));
            Alert.alert('Success', 'Ticket has been marked as resolved.');
          }
        }
      ]
    );
  };

  const handleCloseTicket = () => {
    Alert.alert(
      'Close Ticket',
      'Are you sure you want to close this ticket? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Close', 
          style: 'destructive',
          onPress: () => {
            setTicket(prev => ({ ...prev, status: 'closed' }));
            Alert.alert('Success', 'Ticket has been closed.');
          }
        }
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return '#10B981';
      case 'in_progress': return '#F59E0B';
      case 'open': return '#6B7280';
      case 'closed': return '#6B7280';
      default: return theme.textSecondary;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return '#EF4444';
      case 'high': return '#F59E0B';
      case 'medium': return '#6B7280';
      case 'low': return '#10B981';
      default: return theme.textSecondary;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'booking': return Calendar;
      case 'payment': return DollarSign;
      case 'property': return Home;
      case 'account': return User;
      case 'dispute': return Flag;
      default: return MessageSquare;
    }
  };

  const CategoryIcon = getCategoryIcon(ticket.category);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    header: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    backButton: {
      padding: 8,
      marginRight: 16,
    },
    title: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      flex: 1,
    },
    ticketInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    badgeText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    ticketDetails: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    userSection: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: theme.border,
      marginRight: 12,
    },
    userInfo: {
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
    ticketSubject: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 8,
    },
    ticketDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
      marginBottom: 16,
    },
    ticketMeta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    metaText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginLeft: 4,
    },
    adminActions: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    actionsTitle: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 12,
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
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
    },
    assignButton: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    resolveButton: {
      backgroundColor: '#10B981',
      borderColor: '#10B981',
    },
    closeButton: {
      backgroundColor: 'transparent',
      borderColor: '#EF4444',
    },
    actionButtonText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    assignButtonText: {
      color: theme.background,
    },
    resolveButtonText: {
      color: '#FFFFFF',
    },
    closeButtonText: {
      color: '#EF4444',
    },
    messagesContainer: {
      flex: 1,
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    messageWrapper: {
      marginBottom: 16,
    },
    userMessageWrapper: {
      alignItems: 'flex-end',
    },
    adminMessageWrapper: {
      alignItems: 'flex-start',
    },
    messageBubble: {
      maxWidth: '80%',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 20,
    },
    userMessage: {
      backgroundColor: '#E5E7EB',
      borderBottomRightRadius: 4,
    },
    adminMessage: {
      backgroundColor: theme.text,
      borderBottomLeftRadius: 4,
    },
    messageText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      lineHeight: 22,
    },
    userMessageText: {
      color: theme.text,
    },
    adminMessageText: {
      color: theme.background,
    },
    messageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    senderName: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      marginRight: 8,
    },
    userSenderName: {
      color: theme.text,
    },
    adminSenderName: {
      color: theme.background,
    },
    senderRole: {
      fontSize: 10,
      fontFamily: 'Inter-Regular',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 8,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    timestamp: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 4,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      gap: 12,
    },
    textInput: {
      flex: 1,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 24,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.text,
      maxHeight: 100,
    },
    sendButton: {
      backgroundColor: theme.text,
      borderRadius: 24,
      padding: 12,
    },
    sendButtonDisabled: {
      opacity: 0.5,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color={theme.text} />
            </TouchableOpacity>
            <Text style={styles.title}>Support Ticket #{ticket.id}</Text>
            <View style={styles.ticketInfo}>
              <View style={[styles.badge, { backgroundColor: getPriorityColor(ticket.priority) }]}>
                <Text style={styles.badgeText}>{ticket.priority.toUpperCase()}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: getStatusColor(ticket.status) }]}>
                <Text style={styles.badgeText}>{ticket.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
            </View>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.ticketDetails}>
            <View style={styles.userSection}>
              {ticket.userAvatar ? (
                <Image source={{ uri: ticket.userAvatar }} style={styles.avatar} />
              ) : (
                <View style={styles.avatar} />
              )}
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{ticket.userName}</Text>
                <Text style={styles.userEmail}>{ticket.userEmail}</Text>
              </View>
            </View>

            <Text style={styles.ticketSubject}>{ticket.subject}</Text>
            <Text style={styles.ticketDescription}>{ticket.description}</Text>

            <View style={styles.ticketMeta}>
              <View style={styles.metaItem}>
                <CategoryIcon size={16} color={theme.textSecondary} />
                <Text style={styles.metaText}>{ticket.category}</Text>
              </View>
              <View style={styles.metaItem}>
                <Calendar size={16} color={theme.textSecondary} />
                <Text style={styles.metaText}>Created {new Date(ticket.createdDate).toLocaleDateString()}</Text>
              </View>
              {ticket.assignedTo && (
                <View style={styles.metaItem}>
                  <User size={16} color={theme.textSecondary} />
                  <Text style={styles.metaText}>Assigned to {ticket.assignedTo}</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.adminActions}>
            <Text style={styles.actionsTitle}>Admin Actions</Text>
            <View style={styles.actionsGrid}>
              {!ticket.assignedTo && ticket.status === 'open' && (
                <TouchableOpacity 
                  style={[styles.actionButton, styles.assignButton]}
                  onPress={handleAssignToSelf}
                >
                  <UserCheck size={16} color={theme.background} />
                  <Text style={[styles.actionButtonText, styles.assignButtonText]}>Assign to Me</Text>
                </TouchableOpacity>
              )}
              
              {(ticket.status === 'open' || ticket.status === 'in_progress') && (
                <TouchableOpacity 
                  style={[styles.actionButton, styles.resolveButton]}
                  onPress={handleResolveTicket}
                >
                  <CheckCircle size={16} color="#FFFFFF" />
                  <Text style={[styles.actionButtonText, styles.resolveButtonText]}>Resolve</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity 
                style={[styles.actionButton, styles.closeButton]}
                onPress={handleCloseTicket}
              >
                <Ban size={16} color="#EF4444" />
                <Text style={[styles.actionButtonText, styles.closeButtonText]}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.messagesContainer}>
            {messages.map((msg) => (
              <View 
                key={msg.id} 
                style={[
                  styles.messageWrapper,
                  msg.isFromUser ? styles.userMessageWrapper : styles.adminMessageWrapper
                ]}
              >
                <View style={[
                  styles.messageBubble,
                  msg.isFromUser ? styles.userMessage : styles.adminMessage
                ]}>
                  <View style={styles.messageHeader}>
                    <Text style={[
                      styles.senderName,
                      msg.isFromUser ? styles.userSenderName : styles.adminSenderName
                    ]}>
                      {msg.senderName}
                    </Text>
                    <Text style={[
                      styles.senderRole,
                      { color: msg.isFromUser ? theme.text : theme.background }
                    ]}>
                      {msg.senderRole.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={[
                    styles.messageText,
                    msg.isFromUser ? styles.userMessageText : styles.adminMessageText
                  ]}>
                    {msg.text}
                  </Text>
                </View>
                <Text style={styles.timestamp}>{msg.timestamp}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={message}
            onChangeText={setMessage}
            placeholder="Type your response..."
            placeholderTextColor={theme.textSecondary}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!message.trim()}
          >
            <Send size={20} color={theme.background} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}