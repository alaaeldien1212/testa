import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Send, Image as ImageIcon, Phone, Video } from 'lucide-react-native';

interface ChatMessage {
  id: string;
  text: string;
  timestamp: string;
  isFromUser: boolean;
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const { theme } = useTheme();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: 'Hi! Just wanted to confirm your check-in time for tomorrow.',
      timestamp: '2:30 PM',
      isFromUser: false,
    },
    {
      id: '2',
      text: 'Hello! I should be arriving around 3 PM. Is that okay?',
      timestamp: '2:35 PM',
      isFromUser: true,
    },
    {
      id: '3',
      text: 'Perfect! I\'ll make sure everything is ready for you. The key will be in the lockbox.',
      timestamp: '2:37 PM',
      isFromUser: false,
    },
  ]);
  const scrollViewRef = useRef<ScrollView>(null);

  const sendMessage = () => {
    if (message.trim()) {
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        text: message.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isFromUser: true,
      };
      setMessages(prev => [...prev, newMessage]);
      setMessage('');
      
      // Simulate host response
      setTimeout(() => {
        const hostResponse: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: 'Thanks for your message! I\'ll get back to you soon.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isFromUser: false,
        };
        setMessages(prev => [...prev, hostResponse]);
      }, 1000);
    }
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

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
      gap: 16,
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
  });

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
            <Text style={styles.hostName}>Sarah Chen</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Phone size={20} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Video size={20} color={theme.text} />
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
                msg.isFromUser ? styles.userMessageWrapper : styles.hostMessageWrapper
              ]}
            >
              <View style={[
                styles.messageBubble,
                msg.isFromUser ? styles.userMessage : styles.hostMessage
              ]}>
                <Text style={[
                  styles.messageText,
                  msg.isFromUser ? styles.userMessageText : styles.hostMessageText
                ]}>
                  {msg.text}
                </Text>
              </View>
              <Text style={styles.timestamp}>{msg.timestamp}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.attachButton}>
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