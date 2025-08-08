import { supabase } from './supabase';

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  message: string;
  message_type: 'text' | 'image' | 'file';
  attachment_url?: string;
  attachment_name?: string;
  created_at: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participant_1_id: string;
  participant_2_id: string;
  participant_1_name: string;
  participant_2_name: string;
  participant_1_avatar?: string;
  participant_2_avatar?: string;
  last_message: string;
  last_message_at: string;
  unread_count: number;
  created_at: string;
}

/**
 * Get or create a conversation between two users
 */
export const getOrCreateConversation = async (
  userId1: string, 
  userId2: string
): Promise<string> => {
  try {
    // Check if conversation already exists
    const { data: existingConversation, error: fetchError } = await supabase
      .from('conversations')
      .select('id')
      .or(`and(participant_1_id.eq.${userId1},participant_2_id.eq.${userId2}),and(participant_1_id.eq.${userId2},participant_2_id.eq.${userId1})`)
      .maybeSingle();

    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    if (existingConversation) {
      return existingConversation.id;
    }

    // Get user profiles for names and avatars
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('id, name, avatar_url')
      .in('id', [userId1, userId2]);

    if (usersError) {
      throw usersError;
    }

    const user1 = users.find(u => u.id === userId1);
    const user2 = users.find(u => u.id === userId2);

    // Create new conversation
    const { data: newConversation, error: createError } = await supabase
      .from('conversations')
      .insert([{
        participant_1_id: userId1,
        participant_2_id: userId2,
        participant_1_name: user1?.name || 'Unknown User',
        participant_2_name: user2?.name || 'Unknown User',
        participant_1_avatar: user1?.avatar_url,
        participant_2_avatar: user2?.avatar_url,
        last_message: '',
        last_message_at: new Date().toISOString(),
      }])
      .select('id')
      .single();

    if (createError) {
      throw createError;
    }

    return newConversation.id;
  } catch (error) {
    console.error('Error getting or creating conversation:', error);
    throw error;
  }
};

/**
 * Get user's conversations
 */
export const getUserConversations = async (userId: string): Promise<Conversation[]> => {
  try {
    const { data: conversations, error } = await supabase
      .from('conversations')
      .select('*')
      .or(`participant_1_id.eq.${userId},participant_2_id.eq.${userId}`)
      .order('last_message_at', { ascending: false });

    if (error) {
      throw error;
    }

    return conversations || [];
  } catch (error) {
    console.error('Error fetching conversations:', error);
    throw error;
  }
};

/**
 * Get messages for a conversation
 */
export const getConversationMessages = async (conversationId: string): Promise<ChatMessage[]> => {
  try {
    const { data: messages, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      throw error;
    }

    return messages || [];
  } catch (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }
};

/**
 * Send a text message
 */
export const sendMessage = async (
  conversationId: string,
  senderId: string,
  message: string
): Promise<ChatMessage> => {
  try {
    // Get sender info
    const { data: sender, error: senderError } = await supabase
      .from('profiles')
      .select('name, avatar_url')
      .eq('id', senderId)
      .single();

    if (senderError) {
      throw senderError;
    }

    // Insert message
    const { data: newMessage, error: messageError } = await supabase
      .from('messages')
      .insert([{
        conversation_id: conversationId,
        sender_id: senderId,
        sender_name: sender.name || 'Unknown User',
        sender_avatar: sender.avatar_url,
        message: message.trim(),
        message_type: 'text',
        read: false,
      }])
      .select('*')
      .single();

    if (messageError) {
      throw messageError;
    }

    // Update conversation's last message
    const { error: updateError } = await supabase
      .from('conversations')
      .update({
        last_message: message.trim(),
        last_message_at: new Date().toISOString(),
      })
      .eq('id', conversationId);

    if (updateError) {
      console.error('Error updating conversation:', updateError);
    }

    return newMessage;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * Send an image message
 */
export const sendImageMessage = async (
  conversationId: string,
  senderId: string,
  imageUri: string,
  imageName?: string
): Promise<ChatMessage> => {
  try {
    // Get sender info
    const { data: sender, error: senderError } = await supabase
      .from('profiles')
      .select('name, avatar_url')
      .eq('id', senderId)
      .single();

    if (senderError) {
      throw senderError;
    }

    // Insert image message
    const { data: newMessage, error: messageError } = await supabase
      .from('messages')
      .insert([{
        conversation_id: conversationId,
        sender_id: senderId,
        sender_name: sender.name || 'Unknown User',
        sender_avatar: sender.avatar_url,
        message: imageName || 'Image',
        message_type: 'image',
        attachment_url: imageUri,
        attachment_name: imageName,
        read: false,
      }])
      .select('*')
      .single();

    if (messageError) {
      throw messageError;
    }

    // Update conversation's last message
    const { error: updateError } = await supabase
      .from('conversations')
      .update({
        last_message: '📷 Image',
        last_message_at: new Date().toISOString(),
      })
      .eq('id', conversationId);

    if (updateError) {
      console.error('Error updating conversation:', updateError);
    }

    return newMessage;
  } catch (error) {
    console.error('Error sending image message:', error);
    throw error;
  }
};

/**
 * Mark messages as read
 */
export const markMessagesAsRead = async (
  conversationId: string,
  userId: string
): Promise<void> => {
  try {
    const { error } = await supabase
      .from('messages')
      .update({ read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', userId)
      .eq('read', false);

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('Error marking messages as read:', error);
    throw error;
  }
};

/**
 * Subscribe to new messages in a conversation
 */
export const subscribeToMessages = (
  conversationId: string,
  onNewMessage: (message: ChatMessage) => void
) => {
  const subscription = supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        onNewMessage(payload.new as ChatMessage);
      }
    )
    .subscribe();

  return subscription;
};

/**
 * Subscribe to conversation updates
 */
export const subscribeToConversations = (
  userId: string,
  onConversationUpdate: (conversation: any) => void
) => {
  const subscription = supabase
    .channel(`conversations:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'conversations',
        filter: `or(participant_1_id.eq.${userId},participant_2_id.eq.${userId})`,
      },
      (payload) => {
        onConversationUpdate(payload.new);
      }
    )
    .subscribe();

  return subscription;
};