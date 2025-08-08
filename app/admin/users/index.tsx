import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, Filter, User, Shield, CircleAlert as AlertCircle, CircleCheck as CheckCircle, Clock } from 'lucide-react-native';
import { fetchAdminUsers, AdminUser } from '@/lib/admin';

export default function AdminUsersScreen() {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'hosts' | 'guests' | 'pending' | 'suspended'>('all');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filterOptions = [
    { id: 'all', label: 'All Users' },
    { id: 'hosts', label: 'Hosts' },
    { id: 'guests', label: 'Guests' },
    { id: 'pending', label: 'Pending KYC' },
    { id: 'suspended', label: 'Suspended' },
  ];

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedUsers = await fetchAdminUsers();
      setUsers(fetchedUsers);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user: AdminUser) => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    switch (selectedFilter) {
      case 'hosts': return matchesSearch && user.isHost;
      case 'guests': return matchesSearch && !user.isHost;
      case 'pending': return matchesSearch && user.kycStatus === 'pending';
      case 'suspended': return matchesSearch && user.status === 'suspended';
      default: return matchesSearch;
    }
  });

  const getKYCStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle size={16} color="#10B981" />;
      case 'pending': return <Clock size={16} color="#F59E0B" />;
      case 'rejected': return <AlertCircle size={16} color="#EF4444" />;
      default: return <AlertCircle size={16} color={theme.textSecondary} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'suspended': return '#F59E0B';
      case 'banned': return '#EF4444';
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
    usersList: {
      gap: 16,
      paddingBottom: 140,
    },
    userCard: {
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
    userHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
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
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: '#FFFFFF',
    },
    userDetails: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    detailItem: {
      alignItems: 'center',
    },
    detailValue: {
      fontSize: 16,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 2,
    },
    detailLabel: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    userTags: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12,
    },
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: theme.background,
      borderWidth: 1,
      borderColor: theme.border,
    },
    tagText: {
      fontSize: 12,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginLeft: 4,
    },
    userActions: {
      flexDirection: 'row',
      gap: 12,
    },
    actionButton: {
      flex: 1,
      backgroundColor: theme.text,
      paddingVertical: 8,
      borderRadius: 8,
      alignItems: 'center',
    },
    actionButtonText: {
      color: theme.background,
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
        <Text style={styles.title}>Users Management</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.searchContainer}>
          <Search size={20} color={theme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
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

        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={theme.text} />
            <Text style={styles.emptyText}>Loading users...</Text>
          </View>
        ) : error ? (
          <View style={styles.emptyState}>
            <AlertCircle size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity 
              style={[styles.actionButton, { marginTop: 16 }]}
              onPress={fetchUsers}
            >
              <Text style={styles.actionButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : filteredUsers.length > 0 ? (
          <View style={styles.usersList}>
            {filteredUsers.map((user) => (
              <TouchableOpacity
                key={user.id}
                style={styles.userCard}
                onPress={() => router.push(`/admin/users/${user.id}`)}
              >
                <View style={styles.userHeader}>
                  {user.avatar ? (
                    <Image source={{ uri: user.avatar }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatar} />
                  )}
                  <View style={styles.userInfo}>
                    <Text style={styles.userName}>{user.name}</Text>
                    <Text style={styles.userEmail}>{user.email}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(user.status) }]}>
                    <Text style={styles.statusText}>{user.status.toUpperCase()}</Text>
                  </View>
                </View>

                <View style={styles.userDetails}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailValue}>{user.totalBookings}</Text>
                    <Text style={styles.detailLabel}>Bookings</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailValue}>${user.totalEarnings}</Text>
                    <Text style={styles.detailLabel}>Earnings</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailValue}>{new Date(user.joinedDate).toLocaleDateString()}</Text>
                    <Text style={styles.detailLabel}>Joined</Text>
                  </View>
                </View>

                <View style={styles.userTags}>
                  {user.isHost && (
                    <View style={styles.tag}>
                      <Shield size={12} color={theme.text} />
                      <Text style={styles.tagText}>Host</Text>
                    </View>
                  )}
                  <View style={styles.tag}>
                    {getKYCStatusIcon(user.kycStatus)}
                    <Text style={styles.tagText}>KYC: {user.kycStatus}</Text>
                  </View>
                  {user.isVerified && (
                    <View style={styles.tag}>
                      <CheckCircle size={12} color="#10B981" />
                      <Text style={styles.tagText}>Verified</Text>
                    </View>
                  )}
                </View>

                <View style={styles.userActions}>
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => router.push(`/admin/users/${user.id}`)}
                  >
                    <Text style={styles.actionButtonText}>View Profile</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <User size={48} color={theme.textSecondary} />
            <Text style={styles.emptyText}>No users found matching your criteria</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}