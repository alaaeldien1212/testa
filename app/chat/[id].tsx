import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Image, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Send, Image as ImageIcon, Phone } from 'lucide-react-native';
import { getConversationMessages, sendMessage, sendImageMessage, markMessagesAsRead, subscribeToMessages, ChatMessage } from '@/lib/messaging';
import * as ImagePicker from 'expo-image-picker';
import { uploadListingPicture } from '@/lib/storage';

export default function ChatScreen() {
  const { id: conversationId } = useLocalSearchParams();
  const { theme } = useTheme();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [otherParticipantName, setOtherParticipantName] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (conversationId && user?.id) {
      fetchMessages();
      
      // Subscribe to new messages
      const subscription = subscribeToMessages(conversationId as string, (newMessage) => {
        setMessages(prev => [...prev, newMessage]);
        scrollViewRef.current?.scrollToEnd({ animated: true });
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [conversationId, user?.id]);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  useEffect(() => {
    if (conversationId && user?.id) {
      // Mark messages as read when entering chat
      markMessagesAsRead(conversationId as string, user.id);
    }
  }, [conversationId, user?.id]);

  const fetchMessages = async () => {
    if (!conversationId) return;
    
    try {
      setLoading(true);
      const data = await getConversationMessages(conversationId as string);
      setMessages(data);
      
      // Get other participant's name from first message
      if (data.length > 0) {
        const otherMessage = data.find(msg => msg.sender_id !== user?.id);
        if (otherMessage) {
          setOtherParticipantName(otherMessage.sender_name);
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !conversationId || !user?.id || sending) return;
    
    setSending(true);
    try {
      const newMessage = await sendMessage(conversationId as string, user.id, message);
      setMessages(prev => [...prev, newMessage]);
      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleSendImage = async () => {
    if (!conversationId || !user?.id) return;

    Alert.alert(
      'Send Image',
      'Choose how you want to send an image',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Take Photo', onPress: () => takePhoto() },
        { text: 'Choose from Gallery', onPress: () => pickImage() },
      ]
    );
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSending(true);
        try {
          // Upload image to storage
          const uploadResult = await uploadListingPicture(result.assets[0].uri);
          
          // Send image message
          const newMessage = await sendImageMessage(
            conversationId as string, 
            user!.id, 
            uploadResult.url,
            'Photo'
          );
          
          setMessages(prev => [...prev, newMessage]);
        } catch (error) {
          console.error('Error sending image:', error);
          Alert.alert('Error', 'Failed to send image. Please try again.');
        } finally {
          setSending(false);
        }
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Media library permission is required to select photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSending(true);
        try {
          // Upload image to storage
          const uploadResult = await uploadListingPicture(result.assets[0].uri);
          
          // Send image message
          const newMessage = await sendImageMessage(
            conversationId as string, 
            user!.id, 
            uploadResult.url,
            'Image'
          );
          
          setMessages(prev => [...prev, newMessage]);
        } catch (error) {
          console.error('Error sending image:', error);
          Alert.alert('Error', 'Failed to send image. Please try again.');
        } finally {
          setSending(false);
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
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
    hostName: {
      fontSize: 18,
      fontFamily: 'Inter-Bold',
      color: theme.text,
    },
    headerActions: {
      flexDirection: 'row',
      gap: 8,
    },
    actionButton: {
      padding: 8,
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
    hostMessageWrapper: {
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
    hostMessage: {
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
    hostMessageText: {
      color: theme.text,
    },
    imageMessage: {
      width: 200,
      height: 150,
      borderRadius: 12,
      backgroundColor: theme.border,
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
    attachButton: {
      padding: 8,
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
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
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
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color={theme.text} />
            </TouchableOpacity>
            <Text style={styles.hostName}>Loading...</Text>
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading conversation...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color={theme.text} />
            </TouchableOpacity>
            <Text style={styles.hostName}>{otherParticipantName || 'Chat'}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Phone size={20} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView 
          ref={scrollViewRef}
          style={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => (
            <View 
              key={msg.id} 
              style={[
                styles.messageWrapper,
                msg.sender_id === user?.id ? styles.userMessageWrapper : styles.hostMessageWrapper
              ]}
            >
              <View style={[
                styles.messageBubble,
                msg.sender_id === user?.id ? styles.userMessage : styles.hostMessage
              ]}>
                {msg.message_type === 'image' && msg.attachment_url ? (
                  <Image source={{ uri: msg.attachment_url }} style={styles.imageMessage} />
                ) : (
                  <Text style={[
                    styles.messageText,
                    msg.sender_id === user?.id ? styles.userMessageText : styles.hostMessageText
                  ]}>
                    {msg.message}
                  </Text>
                )}
              </View>
              <Text style={styles.timestamp}>
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.attachButton} onPress={handleSendImage}>
            <ImageIcon size={20} color={theme.textSecondary} />
          </TouchableOpacity>
          <TextInput
            style={styles.textInput}
            value={message}
            onChangeText={setMessage}
            placeholder="Type a message..."
            placeholderTextColor={theme.textSecondary}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendButton, (!message.trim() || sending) && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={!message.trim() || sending}
          >
            <Send size={20} color={theme.background} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}