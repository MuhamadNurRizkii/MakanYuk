import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './authContext';
import { useApp } from './AppContext';
import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  subscribeToNotifications,
  unsubscribeFromNotifications,
} from '../services/notificationService';

const NotificationContext = createContext(null);

const PAGE_LIMIT = 20;

export const NotificationProvider = ({ children }) => {
  const { session, isCustomer, profileLoading } = useAuth();
  const { showToast } = useApp();

  const userId = session?.user?.id || null;
  const isEligibleCustomer = Boolean(userId && !profileLoading && isCustomer);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [unreadOnlyFilter, setUnreadOnlyFilter] = useState(false);

  const activeUserIdRef = useRef(userId);
  const epochRef = useRef(0);
  const channelRef = useRef(null);
  const notificationsRef = useRef(notifications);

  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);

  const resetNotificationState = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
    setIsLoading(false);
    setIsLoadingMore(false);
    setError(null);
    setHasMore(false);
    setUnreadOnlyFilter(false);
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    if (!isEligibleCustomer) return 0;
    const reqEpoch = epochRef.current;
    const reqUserId = userId;

    try {
      const count = await getUnreadNotificationCount();
      if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) return 0;
      setUnreadCount(count);
      return count;
    } catch (err) {
      console.error('Gagal menghitung unread notifikasi:', err);
      return 0;
    }
  }, [isEligibleCustomer, userId]);

  const loadNotifications = useCallback(
    async ({ unreadOnly = unreadOnlyFilter } = {}) => {
      if (!isEligibleCustomer) {
        resetNotificationState();
        return;
      }

      const reqEpoch = epochRef.current;
      const reqUserId = userId;

      setIsLoading(true);
      setError(null);
      setUnreadOnlyFilter(unreadOnly);

      try {
        const [listRes, count] = await Promise.all([
          getNotifications({ limit: PAGE_LIMIT, offset: 0, unreadOnly }),
          getUnreadNotificationCount(),
        ]);

        if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) {
          return;
        }

        setNotifications(listRes.notifications || []);
        setHasMore(Boolean(listRes.hasMore));
        setUnreadCount(count ?? 0);
      } catch (err) {
        if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) {
          return;
        }
        console.error('Gagal mengambil notifikasi:', err);
        setError(err.message || 'Gagal memuat notifikasi dari server.');
      } finally {
        if (epochRef.current === reqEpoch && activeUserIdRef.current === reqUserId) {
          setIsLoading(false);
        }
      }
    },
    [isEligibleCustomer, userId, unreadOnlyFilter, resetNotificationState],
  );

  const loadMoreNotifications = useCallback(async () => {
    if (!isEligibleCustomer || isLoadingMore || !hasMore) return;

    const reqEpoch = epochRef.current;
    const reqUserId = userId;
    const currentOffset = notificationsRef.current.length;

    setIsLoadingMore(true);
    setError(null);

    try {
      const res = await getNotifications({
        limit: PAGE_LIMIT,
        offset: currentOffset,
        unreadOnly: unreadOnlyFilter,
      });

      if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) {
        return;
      }

      setNotifications((prev) => {
        const existingIds = new Set(prev.map((item) => item.id_notification));
        const uniqueNext = (res.notifications || []).filter(
          (item) => !existingIds.has(item.id_notification),
        );
        return [...prev, ...uniqueNext];
      });
      setHasMore(Boolean(res.hasMore));
    } catch (err) {
      if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) {
        return;
      }
      console.error('Gagal memuat notifikasi berikutnya:', err);
      setError(err.message || 'Gagal memuat notifikasi lainnya.');
      showToast(err.message || 'Gagal memuat notifikasi lainnya.', 'error');
    } finally {
      if (epochRef.current === reqEpoch && activeUserIdRef.current === reqUserId) {
        setIsLoadingMore(false);
      }
    }
  }, [isEligibleCustomer, isLoadingMore, hasMore, userId, unreadOnlyFilter, showToast]);

  const refreshNotifications = useCallback(async () => {
    await loadNotifications({ unreadOnly: unreadOnlyFilter });
  }, [loadNotifications, unreadOnlyFilter]);

  const markAsRead = useCallback(
    async (idNotification) => {
      if (!isEligibleCustomer || !idNotification) return false;

      const reqEpoch = epochRef.current;
      const reqUserId = userId;
      const existing = notificationsRef.current.find(
        (n) => String(n.id_notification) === String(idNotification),
      );
      const wasUnread = existing ? !existing.is_read : true;

      try {
        const updated = await markNotificationAsRead(idNotification);
        if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) {
          return false;
        }

        setNotifications((prev) =>
          prev.map((item) =>
            String(item.id_notification) === String(idNotification)
              ? { ...item, ...updated, is_read: true }
              : item,
          ),
        );

        if (wasUnread && updated?.is_read) {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }

        return true;
      } catch (err) {
        if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) {
          return false;
        }
        console.error('Gagal menandai notifikasi sebagai dibaca:', err);
        showToast(err.message || 'Gagal memperbarui status notifikasi.', 'error');
        return false;
      }
    },
    [isEligibleCustomer, userId, showToast],
  );

  const markAllAsRead = useCallback(async () => {
    if (!isEligibleCustomer) return false;

    const reqEpoch = epochRef.current;
    const reqUserId = userId;

    try {
      await markAllNotificationsAsRead();
      if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) {
        return false;
      }

      const nowIso = new Date().toISOString();
      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          is_read: true,
          read_at: item.read_at || nowIso,
        })),
      );
      setUnreadCount(0);
      showToast('Semua notifikasi ditandai telah dibaca.', 'success');
      return true;
    } catch (err) {
      if (epochRef.current !== reqEpoch || activeUserIdRef.current !== reqUserId) {
        return false;
      }
      console.error('Gagal menandai semua notifikasi dibaca:', err);
      showToast(err.message || 'Gagal menandai semua notifikasi.', 'error');
      return false;
    }
  }, [isEligibleCustomer, userId, showToast]);

  // Lifecycle utama: Inisialisasi data + Single Realtime Subscription untuk pelanggan
  useEffect(() => {
    activeUserIdRef.current = userId;
    epochRef.current += 1;
    const currentEpoch = epochRef.current;

    // Pastikan channel lama dibersihkan sebelum membuat subscription baru
    if (channelRef.current) {
      unsubscribeFromNotifications(channelRef.current).catch(() => {});
      channelRef.current = null;
    }

    if (!isEligibleCustomer) {
      resetNotificationState();
      return;
    }

    let cancelled = false;
    let mountedChannel = null;

    // 1. Ambil 20 notifikasi terbaru + unread count
    loadNotifications({ unreadOnly: false });

    // 2. Aktifkan satu subscription Realtime untuk user pelanggan ini
    subscribeToNotifications({
      onInsert: (newNotif) => {
        if (cancelled || epochRef.current !== currentEpoch || !newNotif) return;

        const notifId = String(newNotif.id_notification);
        const alreadyExists = notificationsRef.current.some(
          (item) => String(item.id_notification) === notifId,
        );
        if (alreadyExists) return;

        notificationsRef.current = [newNotif, ...notificationsRef.current];

        setNotifications((prev) => {
          if (prev.some((item) => String(item.id_notification) === notifId)) {
            return prev;
          }
          return [newNotif, ...prev];
        });

        if (!newNotif.is_read) {
          setUnreadCount((c) => c + 1);
        }
      },
      onUpdate: (updatedNotif) => {
        if (cancelled || epochRef.current !== currentEpoch || !updatedNotif) return;

        const notifId = String(updatedNotif.id_notification);
        const existingItem = notificationsRef.current.find(
          (item) => String(item.id_notification) === notifId,
        );
        if (!existingItem) return;

        const wasUnread = !existingItem.is_read;
        const isNowUnread = !updatedNotif.is_read;

        notificationsRef.current = notificationsRef.current.map((item) =>
          String(item.id_notification) === notifId ? { ...item, ...updatedNotif } : item,
        );

        setNotifications((prev) =>
          prev.map((item) =>
            String(item.id_notification) === notifId ? { ...item, ...updatedNotif } : item,
          ),
        );

        if (wasUnread && !isNowUnread) {
          setUnreadCount((c) => Math.max(0, c - 1));
        } else if (!wasUnread && isNowUnread) {
          setUnreadCount((c) => c + 1);
        }
      },
      onStatus: (status, err) => {
        if (cancelled || epochRef.current !== currentEpoch) return;
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('Koneksi Realtime notifikasi bermasalah:', status, err);
        }
      },
    })
      .then((channel) => {
        if (cancelled || epochRef.current !== currentEpoch) {
          if (channel) {
            unsubscribeFromNotifications(channel).catch(() => {});
          }
          return;
        }
        mountedChannel = channel;
        channelRef.current = channel;
      })
      .catch((err) => {
        if (cancelled || epochRef.current !== currentEpoch) return;
        console.error('Gagal berlangganan Realtime notifikasi:', err);
      });

    return () => {
      cancelled = true;
      const targetChannel = mountedChannel || channelRef.current;
      if (targetChannel) {
        unsubscribeFromNotifications(targetChannel).catch(() => {});
        if (channelRef.current === targetChannel) {
          channelRef.current = null;
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEligibleCustomer, userId]);

  const value = {
    notifications,
    unreadCount,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    unreadOnlyFilter,
    isEligibleCustomer,
    loadNotifications,
    loadMoreNotifications,
    refreshUnreadCount,
    markAsRead,
    markAllAsRead,
    refreshNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications harus digunakan di dalam NotificationProvider');
  }
  return context;
};

export default NotificationContext;
