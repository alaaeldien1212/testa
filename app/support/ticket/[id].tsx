import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Send, Clock, CircleCheck as CheckCircle, User } from 'lucide-react-native';

interface TicketMessage {
  id: string;
  text: string;
  timestamp: string;
  isFromUser: boolean;
  senderName: string;
}

const mockTicketMessages: TicketMessage[] = [
  {
    id: '1',
    text: 'Hello! I have an issue with my recent booking payment. The money was charged from my card but the booking still shows as unpaid.',
    timestamp: '2024-03-15 10:30 AM',
    isFromUser: true,
    senderName: 'John Doe',
  },
  {
    id: '2',
    text: 'Hi John! Thank you for contacting us. I can see your booking and I\'m looking into the payment issue right now. Can you please provide the last 4 digits of the card you used?',
    timestamp: '2024-03-15 11:15 AM',
    isFromUser: false,
    senderName: 'Support Team',
  },
  {
    id: '3',
    text: 'Sure! The last 4 digits are 1234. The transaction ID from my bank is TXN789456123.',
    timestamp: '2024-03-15 11:45 AM',
    isFromUser: true,
    senderName: 'John Doe',
  },
];

export default function SupportTicketScreen() {
  const { id } = useLocalSearchParams();
  const { theme } = useTheme();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<TicketMessage[]>(mockTicketMessages);

  const ticket = {
    id: id as string,
    subject: 'Payment not processed for booking',
    category: 'payment',
    priority: 'high',
    status: 'open',
    createdDate: '2024-03-15',
  };

  const sendMessage = () => {
    if (message.trim()) {
      const newMessage: TicketMessage = {
        id: Date.now().toString(),
        text: message.trim(),
        timestamp: new Date().toLocaleString(),
        isFromUser: true,
        senderName: user?.name || 'You',
      };
      setMessages(prev => [...prev, newMessage]);
      setMessage('');
    }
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
    ticketSubject: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    ticketMeta: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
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
    supportMessageWrapper: {
      alignItems: 'flex-start',
    },
    messageBubble: {
      maxWidth: '80%',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 20,
    },
    userMessage: {
      backgroundColor: theme.text,
      borderBottomRightRadius: 4,
    },
    supportMessage: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderBottomLeftRadius: 4,
    },
    messageText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      lineHeight: 22,
    },
    userMessageText: {
      color: theme.background,
    },
    supportMessageText: {
      color: theme.text,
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
      color: theme.background,
    },
    supportSenderName: {
      color: theme.text,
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
            <Text style={styles.title}>Support Ticket</Text>
            <View style={styles.ticketInfo}>
              <View style={[styles.badge, { backgroundColor: getPriorityColor(ticket.priority) }]}>
                <Text style={styles.badgeText}>{ticket.priority.toUpperCase()}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: getStatusColor(ticket.status) }]}>
                <Text style={styles.badgeText}>{ticket.status.replace('_', ' ').toUpperCase()}</Text>
              </View>
            </View>
          </View>
          <Text style={styles.ticketSubject}>{ticket.subject}</Text>
          <Text style={styles.ticketMeta}>
            Ticket #{ticket.id} • Created {new Date(ticket.createdDate).toLocaleDateString()}
          </Text>
        </View>

        <ScrollView 
          style={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => (
            <View 
              key={msg.id} 
              style={[
                styles.messageWrapper,
                msg.isFromUser ? styles.userMessageWrapper : styles.supportMessageWrapper
              ]}
            >
              <View style={[
                styles.messageBubble,
                msg.isFromUser ? styles.userMessage : styles.supportMessage
              ]}>
                <View style={styles.messageHeader}>
                  <Text style={[
                    styles.senderName,
                    msg.isFromUser ? styles.userSenderName : styles.supportSenderName
                  ]}>
                    {msg.senderName}
                  </Text>
                </View>
                <Text style={[
                  styles.messageText,
                  msg.isFromUser ? styles.userMessageText : styles.supportMessageText
                ]}>
                  {msg.text}
                </Text>
              </View>
              <Text style={styles.timestamp}>{msg.timestamp}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={message}
            onChangeText={setMessage}
            placeholder="Type your message..."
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