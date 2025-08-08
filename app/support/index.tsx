import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, MessageCircle, Send, Calendar, DollarSign, Chrome as Home, User, Flag, CircleHelp as HelpCircle } from 'lucide-react-native';

interface SupportCategory {
  id: string;
  title: string;
  description: string;
  icon: any;
}

interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  description: string;
  createdDate: string;
  lastUpdated: string;
  messages: number;
}

const supportCategories: SupportCategory[] = [
  {
    id: 'booking',
    title: 'Booking Issues',
    description: 'Problems with reservations, cancellations, or modifications',
    icon: Calendar,
  },
  {
    id: 'payment',
    title: 'Payment & Billing',
    description: 'Payment problems, refunds, or billing questions',
    icon: DollarSign,
  },
  {
    id: 'property',
    title: 'Property Concerns',
    description: 'Issues with property listings or host spaces',
    icon: Home,
  },
  {
    id: 'account',
    title: 'Account & Profile',
    description: 'Account settings, verification, or profile issues',
    icon: User,
  },
  {
    id: 'dispute',
    title: 'Disputes',
    description: 'Conflicts with hosts or guests that need resolution',
    icon: Flag,
  },
  {
    id: 'other',
    title: 'Other',
    description: 'General questions or issues not covered above',
    icon: HelpCircle,
  },
];

let mockUserTickets: SupportTicket[] = [
  {
    id: '1',
    subject: 'Payment not processed for booking',
    category: 'payment',
    priority: 'high',
    status: 'open',
    description: 'My payment was charged but booking shows as unpaid',
    createdDate: '2024-03-15',
    lastUpdated: '2024-03-15',
    messages: 3,
  },
  {
    id: '2',
    subject: 'Host not responding to messages',
    category: 'booking',
    priority: 'medium',
    status: 'in_progress',
    description: 'I have been trying to contact the host for 2 days with no response',
    createdDate: '2024-03-12',
    lastUpdated: '2024-03-14',
    messages: 5,
  },
];

export default function CustomerSupportScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [showCreateTicket, setShowCreateTicket] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');

  const handleCreateTicket = () => {
    if (!selectedCategory || !subject.trim() || !description.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Create new ticket
    const newTicket: SupportTicket = {
      id: (mockUserTickets.length + 1).toString(),
      subject: subject.trim(),
      category: selectedCategory as any,
      priority: priority,
      status: 'open',
      description: description.trim(),
      createdDate: new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString().split('T')[0],
      messages: 1,
    };

    // Add to tickets list (in real app, this would be an API call)
    mockUserTickets.push(newTicket);

    Alert.alert(
      'Support Ticket Created Successfully! 🎉',
      'Thank you for contacting us! Your ticket has been submitted and our support team will assist you within 24 hours. You can track the progress of your ticket in the "Your Support Tickets" section below.',
      [{ text: 'OK', onPress: () => {
        setShowCreateTicket(false);
        setSelectedCategory('');
        setSubject('');
        setDescription('');
        setPriority('medium');
      }}]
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
    createButton: {
      backgroundColor: theme.text,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    createButtonText: {
      color: theme.background,
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 24,
    },
    welcomeSection: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
      alignItems: 'center',
    },
    welcomeTitle: {
      fontSize: 20,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 8,
    },
    welcomeText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
    categoriesSection: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    categoriesGrid: {
      gap: 12,
      paddingBottom: 140,
    },
    categoryCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
    },
    categoryIcon: {
      marginRight: 16,
    },
    categoryInfo: {
      flex: 1,
    },
    categoryTitle: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    categoryDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
    },
    ticketsSection: {
      marginBottom: 32,
    },
    ticketCard: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
    },
    ticketHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 8,
    },
    ticketSubject: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      flex: 1,
      marginRight: 12,
    },
    ticketBadges: {
      gap: 8,
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    priorityBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    badgeText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    ticketDescription: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
      marginBottom: 12,
    },
    ticketFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    ticketDate: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    ticketMessages: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    createTicketModal: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 16,
      padding: 20,
      marginBottom: 24,
    },
    modalTitle: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 16,
    },
    categorySelector: {
      marginBottom: 16,
    },
    categoryOptions: {
      gap: 8,
    },
    categoryOption: {
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
    },
    categoryOptionActive: {
      backgroundColor: theme.text,
      borderColor: theme.text,
    },
    categoryOptionText: {
      fontSize: 14,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 12,
    },
    categoryOptionTextActive: {
      color: theme.background,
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
    prioritySelector: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 16,
    },
    priorityOption: {
      flex: 1,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: 'center',
    },
    priorityOptionActive: {
      borderColor: theme.text,
      backgroundColor: theme.text,
    },
    priorityText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
    },
    priorityTextActive: {
      color: theme.background,
    },
    modalActions: {
      flexDirection: 'row',
      gap: 12,
    },
    cancelButton: {
      flex: 1,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.border,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    cancelButtonText: {
      color: theme.text,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
    },
    submitButton: {
      flex: 2,
      backgroundColor: theme.text,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
    },
    submitButtonText: {
      color: theme.background,
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      marginLeft: 8,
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
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Customer Support</Text>
        </View>
        {!showCreateTicket && (
          <TouchableOpacity 
            style={styles.createButton}
            onPress={() => setShowCreateTicket(true)}
          >
            <MessageCircle size={16} color={theme.background} />
            <Text style={styles.createButtonText}>New Ticket</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>How can we help you?</Text>
          <Text style={styles.welcomeText}>
            Our support team is here to help you with any questions or issues you may have. 
            Create a support ticket and we'll get back to you as soon as possible.
          </Text>
        </View>

        {showCreateTicket ? (
          <View style={styles.createTicketModal}>
            <Text style={styles.modalTitle}>Create Support Ticket</Text>
            
            <View style={styles.categorySelector}>
              <Text style={styles.label}>Category *</Text>
              <View style={styles.categoryOptions}>
                {supportCategories.map((category) => {
                  const isSelected = selectedCategory === category.id;
                  const IconComponent = category.icon;
                  
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={[styles.categoryOption, isSelected && styles.categoryOptionActive]}
                      onPress={() => setSelectedCategory(category.id)}
                    >
                      <IconComponent 
                        size={20} 
                        color={isSelected ? theme.background : theme.text} 
                      />
                      <Text style={[styles.categoryOptionText, isSelected && styles.categoryOptionTextActive]}>
                        {category.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Subject *</Text>
              <TextInput
                style={styles.input}
                value={subject}
                onChangeText={setSubject}
                placeholder="Brief description of your issue"
                placeholderTextColor={theme.textSecondary}
                maxLength={100}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Please provide detailed information about your issue..."
                placeholderTextColor={theme.textSecondary}
                multiline
                maxLength={1000}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Priority</Text>
              <View style={styles.prioritySelector}>
                {['low', 'medium', 'high', 'urgent'].map((p) => {
                  const isSelected = priority === p;
                  return (
                    <TouchableOpacity
                      key={p}
                      style={[styles.priorityOption, isSelected && styles.priorityOptionActive]}
                      onPress={() => setPriority(p as any)}
                    >
                      <Text style={[styles.priorityText, isSelected && styles.priorityTextActive]}>
                        {p.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowCreateTicket(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleCreateTicket}>
                <Send size={16} color={theme.background} />
                <Text style={styles.submitButtonText}>Create Ticket</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.categoriesSection}>
              <Text style={styles.sectionTitle}>Common Issues</Text>
              <View style={styles.categoriesGrid}>
                {supportCategories.map((category) => {
                  const IconComponent = category.icon;
                  
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={styles.categoryCard}
                      onPress={() => {
                        setSelectedCategory(category.id);
                        setShowCreateTicket(true);
                      }}
                    >
                      <IconComponent size={24} color={theme.text} style={styles.categoryIcon} />
                      <View style={styles.categoryInfo}>
                        <Text style={styles.categoryTitle}>{category.title}</Text>
                        <Text style={styles.categoryDescription}>{category.description}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.ticketsSection}>
              <Text style={styles.sectionTitle}>Your Support Tickets ({mockUserTickets.length})</Text>
              
              {mockUserTickets.length > 0 ? (
                mockUserTickets.map((ticket) => (
                  <TouchableOpacity
                    key={ticket.id}
                    style={styles.ticketCard}
                    onPress={() => router.push(`/support/ticket/${ticket.id}`)}
                  >
                    <View style={styles.ticketHeader}>
                      <Text style={styles.ticketSubject}>{ticket.subject}</Text>
                      <View style={styles.ticketBadges}>
                        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(ticket.priority) }]}>
                          <Text style={styles.badgeText}>{ticket.priority.toUpperCase()}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ticket.status) }]}>
                          <Text style={styles.badgeText}>{ticket.status.replace('_', ' ').toUpperCase()}</Text>
                        </View>
                      </View>
                    </View>
                    
                    <Text style={styles.ticketDescription} numberOfLines={2}>
                      {ticket.description}
                    </Text>
                    
                    <View style={styles.ticketFooter}>
                      <Text style={styles.ticketDate}>
                        Created {new Date(ticket.createdDate).toLocaleDateString()}
                      </Text>
                      <Text style={styles.ticketMessages}>
                        {ticket.messages} messages
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <MessageCircle size={48} color={theme.textSecondary} />
                  <Text style={styles.emptyText}>
                    No support tickets yet.{'\n'}
                    Create a ticket if you need help!
                  </Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}