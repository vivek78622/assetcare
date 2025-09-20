import { useState, useEffect, useCallback } from 'react';
import { NotificationService, Notification } from '@/lib/services/notificationService';
import { useAuth } from '@/context/FirebaseAuthContext';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useAuth();

  useEffect(() => {
    if (!userProfile?.uid || !userProfile?.companyId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    
    try {
      const unsubscribe = NotificationService.subscribeToUserNotifications(
        userProfile.uid,
        userProfile.companyId,
        (newNotifications) => {
          if (Array.isArray(newNotifications)) {
            setNotifications(newNotifications);
          }
          setLoading(false);
        }
      );

      // Set a timeout to stop loading if no response
      const timeout = setTimeout(() => {
        setLoading(false);
      }, 5000);

      return () => {
        clearTimeout(timeout);
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        }
      };
    } catch (error) {
      console.error('Error setting up notifications:', error);
      setLoading(false);
    }
  }, [userProfile?.uid, userProfile?.companyId, userProfile?.role]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await NotificationService.markAsRead(notificationId);
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!userProfile) return;
    try {
      await NotificationService.markAllAsRead(userProfile.uid, userProfile.companyId);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, [userProfile]);



  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await NotificationService.deleteNotification(notificationId);
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  }, []);

  const clearAll = useCallback(async () => {
    if (!userProfile) return;
    try {
      await NotificationService.clearAllNotifications(userProfile.uid, userProfile.companyId);
    } catch (error) {
      console.error('Error clearing all notifications:', error);
    }
  }, [userProfile]);

  const unreadCount = notifications.length;
  const criticalCount = notifications.filter(n => n.priority === 'critical').length;
  const todayCount = notifications.filter(n => {
    try {
      const today = new Date();
      const notifDate = n.timestamp?.toDate ? n.timestamp.toDate() : new Date(n.timestamp);
      return notifDate.toDateString() === today.toDateString();
    } catch {
      return false;
    }
  }).length;

  const pinnedNotifications: Notification[] = [];
  const unreadNotifications = notifications;

  return {
    notifications,
    loading,
    unreadCount,
    criticalCount,
    todayCount,
    pinnedNotifications,
    unreadNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll
  };
};