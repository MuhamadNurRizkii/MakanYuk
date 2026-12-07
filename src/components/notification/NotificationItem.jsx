import React from 'react';
import { ShoppingBag, Clock, CreditCard, Bell, ChevronRight } from 'lucide-react';

export const formatNotificationTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);

  if (diffSec < 60) {
    return 'Baru saja';
  }
  if (diffMin < 60) {
    return `${diffMin} menit lalu`;
  }
  if (diffHours < 24) {
    return `${diffHours} jam lalu`;
  }

  const jakartaOptions = { timeZone: 'Asia/Jakarta' };
  const dateJakarta = new Date(date.toLocaleString('en-US', jakartaOptions));
  const nowJakarta = new Date(now.toLocaleString('en-US', jakartaOptions));

  const yesterday = new Date(nowJakarta);
  yesterday.setDate(nowJakarta.getDate() - 1);
  if (
    dateJakarta.getDate() === yesterday.getDate() &&
    dateJakarta.getMonth() === yesterday.getMonth() &&
    dateJakarta.getFullYear() === yesterday.getFullYear()
  ) {
    const timeStr = date
      .toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Jakarta',
      })
      .replace(':', '.');
    return `Kemarin, ${timeStr} WIB`;
  }

  const fullDate = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
  const fullTime = date
    .toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Jakarta',
    })
    .replace(':', '.');

  return `${fullDate}, ${fullTime} WIB`;
};

const getNotificationIcon = (type) => {
  switch (type) {
    case 'order_created':
      return ShoppingBag;
    case 'order_status':
      return Clock;
    case 'payment_status':
      return CreditCard;
    default:
      return Bell;
  }
};

const NotificationItem = ({ notification, onClick, compact = false }) => {
  const Icon = getNotificationIcon(notification?.type);
  const isUnread = !notification?.is_read;

  return (
    <button
      type="button"
      onClick={() => onClick?.(notification)}
      className={`w-full text-left flex items-start gap-3 transition-colors ${
        compact ? 'px-4 py-3' : 'p-4 rounded-card border shadow-card'
      } ${
        isUnread
          ? compact
            ? 'bg-secondary-fixed/35 hover:bg-secondary-fixed/50'
            : 'bg-secondary-fixed/25 border-luxury-gold/50 hover:border-luxury-gold'
          : compact
          ? 'bg-white hover:bg-luxury-gray-light'
          : 'bg-white border-outline-variant hover:border-luxury-gray'
      }`}
    >
      {/* Icon Box */}
      <div
        className={`w-9 h-9 rounded-btn flex items-center justify-center shrink-0 mt-0.5 ${
          isUnread
            ? 'bg-luxury-black text-luxury-gold'
            : 'bg-luxury-gray-light text-luxury-gray-dark border border-outline-variant'
        }`}
      >
        <Icon className="w-4 h-4" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-xs leading-snug ${
              isUnread ? 'font-bold text-luxury-black' : 'font-semibold text-luxury-black/85'
            }`}
          >
            {notification?.title || 'Notifikasi Pesanan'}
          </p>

          <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
            {isUnread && (
              <span
                className="w-2 h-2 rounded-full bg-luxury-gold"
                title="Belum dibaca"
              />
            )}
            {!compact && notification?.id_order && (
              <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
            )}
          </div>
        </div>

        <p
          className={`text-xs text-luxury-gray-dark mt-1 leading-relaxed ${
            compact ? 'line-clamp-2' : ''
          }`}
        >
          {notification?.message || ''}
        </p>

        <div className="flex items-center justify-between gap-2 mt-1.5">
          <span className="text-[11px] text-luxury-gray font-medium">
            {formatNotificationTime(notification?.created_at)}
          </span>
          {!compact && notification?.id_order && (
            <span className="text-[11px] font-semibold text-luxury-gold">
              Lihat Detail Pesanan
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

export default NotificationItem;
