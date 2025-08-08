import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageThread } from '@/components/MessageThread';
import { getUserConversations, Conversation } from '@/lib/messaging';
import { MessageCircle } from 'lucide-react-native';

export default function MessagesScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [conversations, setConversations] = React.useState<Conversation[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (user?.id) {
      fetchConversations();
    }
  }, [user?.id]);

  const fetchConversations = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await getUserConversations(user.id);
      setConversations(data);
    } catch (err) {
      console.error('Error fetching conversations:', err);
      setError('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      paddingHorizontal: 24,
      paddingTop: 16,
    },
    title: {
      fontSize: 24,
      fontFamily: 'Inter-Bold',
      color: theme.text,
      marginBottom: 24,
    },
    messagesContainer: {
      gap: 16,
      paddingBottom: 140,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 64,
    },
    emptyText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      textAlign: 'center',
      marginTop: 16,
    },
    loadingContainer: {
      alignItems: 'center',
      paddingVertical: 64,
    },
    loadingText: {
      fontSize: 16,
      fontFamily: 'Inter-Regular',
      color: theme.textSecondary,
      marginTop: 16,
    },
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Messages</Text>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.text} />
            <Text style={styles.loadingText}>Loading conversations...</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>Messages</Text>
          
          {conversations.length > 0 ? (
            <View style={styles.messagesContainer}>
              {conversations.map((conversation) => {
                // Transform conversation to message format for MessageThread component
                const otherParticipant = conversation.participant_1_id === user?.id 
                  ? {
                      id: conversation.participant_2_id,
                      name: conversation.participant_2_name,
                      avatar: conversation.participant_2_avatar,
                    }
                  : {
                      id: conversation.participant_1_id,
                      name: conversation.participant_1_name,
                      avatar: conversation.participant_1_avatar,
                    };

                const messageData = {
                  id: conversation.id,
                  sender: otherParticipant.name,
                  avatar: otherParticipant.avatar || '',
                  lastMessage: conversation.last_message || 'No messages yet',
                  timestamp: new Date(conversation.last_message_at).toLocaleString(),
                  unread: conversation.unread_count > 0,
                };

                return <MessageThread key={conversation.id} message={messageData} />;
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MessageCircle size={48} color={theme.textSecondary} />
              <Text style={styles.emptyText}>
                No messages yet.{'\n'}
                Start a conversation with a host!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}