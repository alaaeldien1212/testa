import { supabase } from './supabase';

export interface NotificationData {
  id: string;
  userId: string;
  type: 'new_listing' | 'booking_update' | 'message' | 'review' | 'follow';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  createdAt: string;
}

/**
 * Send notification to followers when host creates new listing
 */
export const notifyFollowersOfNewListing = async (hostId: string, listingId: string, listingTitle: string) => {
  try {
    // Get all followers of this host
    const { data: followers, error: followersError } = await supabase
      .from('host_follows')
      .select('follower_id')
      .eq('host_id', hostId);

    if (followersError) {
      console.error('Error fetching followers:', followersError);
      return;
    }

    if (!followers || followers.length === 0) {
      console.log('No followers to notify');
      return;
    }

    // Get host name
    const { data: hostProfile, error: hostError } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', hostId)
      .single();

    if (hostError) {
      console.error('Error fetching host profile:', hostError);
      return;
    }

    const hostName = hostProfile?.name || 'A host you follow';

    // Create notifications for all followers
    const notifications = followers.map(follower => ({
      user_id: follower.follower_id,
      type: 'new_listing',
      title: 'New Property Listed!',
      message: `${hostName} just listed a new property: ${listingTitle}`,
      data: {
        hostId,
        listingId,
        hostName,
        listingTitle,
      },
      read: false,
    }));

    // Insert notifications
    const { error: notificationError } = await supabase
      .from('notifications')
      .insert(notifications);

    if (notificationError) {
      console.error('Error creating notifications:', notificationError);
      return;
    }

    console.log(`Sent notifications to ${followers.length} followers about new listing`);

    // TODO: Send push notifications here if implemented
    // await sendPushNotifications(followers, notificationData);

  } catch (error) {
    console.error('Error notifying followers:', error);
  }
};

/**
 * Get notifications for a user
 */
export const getUserNotifications = async (userId: string): Promise<NotificationData[]> => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }

    return data.map(notification => ({
      id: notification.id,
      userId: notification.user_id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      data: notification.data,
      read: notification.read,
      createdAt: notification.created_at,
    }));
  } catch (error) {
    console.error('Error in getUserNotifications:', error);
    return [];
  }
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (notificationId: string) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true, updated_at: new Date().toISOString() })
      .eq('id', notificationId);

    if (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in markNotificationAsRead:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read for a user
 */
export const markAllNotificationsAsRead = async (userId: string) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true, updated_at: new Date().toISOString() })
      .eq('user_id', userId)
      .eq('read', false);

    if (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in markAllNotificationsAsRead:', error);
    throw error;
  }
};

/**
 * Delete notification
 */
export const deleteNotification = async (notificationId: string) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in deleteNotification:', error);
    throw error;
  }
};