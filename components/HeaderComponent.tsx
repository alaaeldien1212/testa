import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { Bell } from 'lucide-react-native';

export const HeaderComponent: React.FC = () => {
  const { theme } = useTheme();
  const { user } = useAuth();

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    greeting: {
      flex: 1,
    },
    welcomeText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    nameText: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    rightSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    notificationButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.greeting}>
        <Text style={styles.welcomeText}>Welcome back,</Text>
        <Text style={styles.nameText}>{user?.name || 'Guest'}</Text>
      </View>
      
      <View style={styles.rightSection}>
        <TouchableOpacity style={styles.notificationButton}>
          <Bell size={20} color={theme.text} />
        </TouchableOpacity>
        
        {user?.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar} />
        )}
      </View>
    </View>
  );
};