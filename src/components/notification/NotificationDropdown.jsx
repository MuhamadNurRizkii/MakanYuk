import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import NotificationItem from './NotificationItem';
import { Bell, CheckCheck, ArrowRight, Loader2 } from 'lucide-react';

const NotificationDropdown = ({ onClose }) => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    isLoading,
    markAsRead,
    markAllAsRead,
  } = useNotifications();

  const recentNotifications = notifications.slice(0, 5);

  const handleItemClick = async (notification) => {
    if (!notification) return;

    if (!notification.is_read) {
      await markAsRead(notification.id_notification);
    }

    onClose?.();

    if (notification.id_order) {
      navigate('/orders', {
        state: {
          newOrderId: notification.id_order,
          fromNotification: true,
        },
      });
    } else {
      navigate('/customer/notifications');
    }
  };

  const handleMarkAll = async (e) => {
    e.stopPropagation();
    await markAllAsRead();
  };

  return (
    <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[4.75rem] sm:top-auto sm:mt-2 sm:w-96 rounded-card bg-white shadow-elevated border border-outline-variant overflow-hidden z-50">
      {/* Header */}
      <div className="px-4 py-3 bg-luxury-black text-white flex items-center justify-between gap-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold tracking-wide">Notifikasi</span>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-badge bg-luxury-gold text-luxury-black text-[10px] font-bold">
              {unreadCount > 99 ? '99+' : unreadCount} baru
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAll}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-luxury-gold hover:text-luxury-gold-hover transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Tandai Semua Dibaca</span>
          </button>
        )}
      </div>

      {/* Body */}
      <div className="max-h-[360px] overflow-y-auto divide-y divide-outline-variant/60">
        {isLoading && recentNotifications.length === 0 ? (
          <div className="py-10 px-4 text-center flex flex-col items-center gap-2">
            <Loader2 className="w-5 h-5 text-luxury-gold animate-spin" />
            <span className="text-xs text-luxury-gray-dark">Memuat notifikasi...</span>
          </div>
        ) : recentNotifications.length === 0 ? (
          <div className="py-10 px-4 text-center flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-btn bg-luxury-gray-light border border-outline-variant flex items-center justify-center text-luxury-gray">
              <Bell className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-luxury-black">Belum ada notifikasi</p>
            <p className="text-[11px] text-luxury-gray-dark max-w-[220px]">
              Pembaruan status pesanan dan pembayaran Anda akan muncul di sini.
            </p>
          </div>
        ) : (
          recentNotifications.map((item) => (
            <NotificationItem
              key={item.id_notification}
              notification={item}
              onClick={handleItemClick}
              compact
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 bg-luxury-gray-light border-t border-outline-variant">
        <Link
          to="/customer/notifications"
          onClick={() => onClose?.()}
          className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-luxury-black hover:text-luxury-gold transition-colors"
        >
          <span>Lihat Semua Notifikasi</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default NotificationDropdown;
