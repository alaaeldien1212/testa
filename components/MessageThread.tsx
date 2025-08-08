import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';

interface Message {
  id: string;
  sender: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unread: boolean;
}

interface MessageThreadProps {
  message: Message;
}

export const MessageThread: React.FC<MessageThreadProps> = ({ message }) => {
  const { theme } = useTheme();

  const handlePress = () => {
    router.push(`/chat/${message.id}`);
  };

  const styles = StyleSheet.create({
    container: {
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
    header: {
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
    name: {
      fontSize: 16,
      fontFamily: 'Inter-SemiBold',
      color: theme.text,
      marginBottom: 2,
    },
    timestamp: {
      fontSize: 12,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
    },
    unreadBadge: {
      backgroundColor: '#EF4444',
      borderRadius: 10,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    unreadText: {
      color: '#FFFFFF',
      fontSize: 10,
      fontFamily: 'Inter-SemiBold',
    },
    messageText: {
      fontSize: 14,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      lineHeight: 20,
    },
  });

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.header}>
        <Image source={{ uri: message.avatar }} style={styles.avatar} />
        <View style={styles.userInfo}>
          <Text style={styles.name}>{message.sender}</Text>
          <Text style={styles.timestamp}>{message.timestamp}</Text>
        </View>
        {message.unread && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>NEW</Text>
          </View>
        )}
      </View>
      <Text style={styles.messageText} numberOfLines={2}>
        {message.lastMessage}
      </Text>
    </TouchableOpacity>
  );
};