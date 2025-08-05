import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, MessageCircle, Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, User, Calendar, Flag, MessageSquare, DollarSign, Chrome as Home } from 'lucide-react-native';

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
  messages: number;
}

const mockTickets: SupportTicket[] = [
  {
    id: '1',
    userId: '1',
    userName: 'John Doe',
    userAvatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
    userEmail: 'john@example.com',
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
    userId: '2',
    userName: 'Sarah Chen',
    userAvatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    userEmail: 'sarah@example.com',
    subject: 'Property listing rejected without reason',
    category: 'property',
    priority: 'medium',
    status: 'in_progress',
    description: 'My property was rejected but I didn\'t receive any explanation',
    createdDate: '2024-03-14',
    lastUpdated: '2024-03-15',
    assignedTo: 'Admin',
    messages: 5,
  },
  {
    id: '3',
    userId: '3',
    userName: 'Mike Johnson',
    userEmail: 'mike@example.com',
    subject: 'Guest damaged property',
    category: 'dispute',
    priority: 'urgent',
    status: 'open',
    description: 'Guest left property in poor condition, seeking compensation',
    createdDate: '2024-03-13',
    lastUpdated: '2024-03-14',
    messages: 8,
  },
];

export default function AdminSupportScreen() {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'open' | 'in_progress' | 'resolved' | 'urgent'>('all');

  const filterOptions = [
    { id: 'all', label: 'All Tickets' },
    { id: 'open', label: 'Open' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'resolved', label: 'Resolved' },
    { id: 'urgent', label: 'Urgent' },
  ];

  const filteredTickets = mockTickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.userEmail.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedFilter === 'urgent') return matchesSearch && ticket.priority === 'urgent';
    if (selectedFilter === 'all') return matchesSearch;
    return matchesSearch && ticket.status === selectedFilter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle size={16} color="#10B981" />;
      case 'in_progress': return <Clock size={16} color="#F59E0B" />;
      case 'open': return <MessageCircle size={16} color="#6B7280" />;
      case 'closed': return <CheckCircle size={16} color="#6B7280" />;
      default: return <MessageCircle size={16} color={theme.textSecondary} />;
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

  const handleAssignTicket = (ticketId: string) => {
    Alert.alert('Assign Ticket', `Assign ticket ${ticketId} to admin for handling.`);
  };

  const handleResolveTicket = (ticketId: string) => {
    Alert.alert(
      'Resolve Ticket',
      'Mark this ticket as resolved?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Resolve', 
          onPress: () => Alert.alert('Success', 'Ticket has been marked as resolved.')
        }
      ]
    );
  };

  const getStats = () => {
    const total = mockTickets.length;
    const open = mockTickets.filter(t => t.status === 'open').length;
    const inProgress = mockTickets.filter(t => t.status === 'in_progress').length;
    const urgent = mockTickets.filter(t => t.priority === 'urgent').length;
    
    return { total, open, inProgress, urgent };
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
    ticketsList: {
      gap: 16,
      paddingBottom: 120,
    },
    ticketCard: {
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
    ticketCardUrgent: {
      borderColor: '#EF4444',
      borderWidth: 2,
    },
    ticketHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    ticketInfo: {
      flex: 1,
      marginRight: 12,
    },
    ticketSubject: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 4,
    },
    userInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    avatar: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.border,
      marginRight: 8,
    },
    userName: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    ticketMeta: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: 8,
    },
    priorityBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      alignSelf: 'flex-end',
    },
    priorityText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      alignSelf: 'flex-end',
    },
    statusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
      marginLeft: 4,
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
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    ticketDetails: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    detailItem: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    detailText: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginLeft: 4,
    },
    ticketActions: {
      flexDirection: 'row',
      gap: 8,
    },
    actionButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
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
    actionButtonText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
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
        <Text style={styles.title}>Customer Support</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Support Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total Tickets</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.open}</Text>
              <Text style={styles.statLabel}>Open</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.inProgress}</Text>
              <Text style={styles.statLabel}>In Progress</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{stats.urgent}</Text>
              <Text style={styles.statLabel}>Urgent</Text>
            </View>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color={theme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search tickets..."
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

        {filteredTickets.length > 0 ? (
          <View style={styles.ticketsList}>
            {filteredTickets.map((ticket) => {
              const CategoryIcon = getCategoryIcon(ticket.category);
              return (
                <TouchableOpacity
                  key={ticket.id}
                  style={[styles.ticketCard, ticket.priority === 'urgent' && styles.ticketCardUrgent]}
                  onPress={() => router.push(`/admin/support/${ticket.id}`)}
                >
                  <View style={styles.ticketHeader}>
                    <View style={styles.ticketInfo}>
                      <Text style={styles.ticketSubject}>{ticket.subject}</Text>
                      <View style={styles.userInfo}>
                        {ticket.userAvatar ? (
                          <Image source={{ uri: ticket.userAvatar }} style={styles.avatar} />
                        ) : (
                          <View style={styles.avatar} />
                        )}
                        <Text style={styles.userName}>{ticket.userName}</Text>
                      </View>
                    </View>
                    <View style={styles.ticketMeta}>
                      <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(ticket.priority) }]}>
                        <Text style={styles.priorityText}>{ticket.priority.toUpperCase()}</Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ticket.status) }]}>
                        {getStatusIcon(ticket.status)}
                        <Text style={styles.statusText}>{ticket.status.replace('_', ' ').toUpperCase()}</Text>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.ticketDescription} numberOfLines={2}>
                    {ticket.description}
                  </Text>

                  <View style={styles.ticketFooter}>
                    <View style={styles.ticketDetails}>
                      <View style={styles.detailItem}>
                        <CategoryIcon size={12} color={theme.textSecondary} />
                        <Text style={styles.detailText}>{ticket.category}</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <MessageSquare size={12} color={theme.textSecondary} />
                        <Text style={styles.detailText}>{ticket.messages} messages</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Calendar size={12} color={theme.textSecondary} />
                        <Text style={styles.detailText}>{new Date(ticket.createdDate).toLocaleDateString()}</Text>
                      </View>
                    </View>

                    <View style={styles.ticketActions}>
                      {ticket.status === 'open' && (
                        <TouchableOpacity 
                          style={[styles.actionButton, styles.assignButton]}
                          onPress={() => handleAssignTicket(ticket.id)}
                        >
                          <Text style={styles.actionButtonText}>Assign</Text>
                        </TouchableOpacity>
                      )}
                      {(ticket.status === 'in_progress' || ticket.status === 'open') && (
                        <TouchableOpacity 
                          style={[styles.actionButton, styles.resolveButton]}
                          onPress={() => handleResolveTicket(ticket.id)}
                        >
                          <Text style={styles.actionButtonText}>Resolve</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <MessageCircle size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>No support tickets found matching your criteria</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}