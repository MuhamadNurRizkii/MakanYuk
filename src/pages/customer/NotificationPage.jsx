import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import NotificationItem from '../../components/notification/NotificationItem';
import {
  Bell,
  CheckCheck,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Loader2,
} from 'lucide-react';

const NotificationPage = () => {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    unreadOnlyFilter,
    loadNotifications,
    loadMoreNotifications,
    markAsRead,
    markAllAsRead,
    refreshNotifications,
  } = useNotifications();

  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const handleFilterChange = (unreadOnly) => {
    if (unreadOnly === unreadOnlyFilter && !error) return;
    loadNotifications({ unreadOnly });
  };

  const handleMarkAll = async () => {
    if (isMarkingAll || unreadCount === 0) return;
    setIsMarkingAll(true);
    try {
      await markAllAsRead();
    } finally {
      setIsMarkingAll(false);
    }
  };

  const handleItemClick = async (notification) => {
    if (!notification) return;

    if (!notification.is_read) {
      await markAsRead(notification.id_notification);
    }

    if (notification.id_order) {
      navigate('/orders', {
        state: {
          newOrderId: notification.id_order,
          fromNotification: true,
        },
      });
    }
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 md:px-6 py-8 pb-24">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-luxury-gray-dark mb-6">
        <Link to="/" className="hover:text-luxury-black transition-colors">
          Beranda
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-luxury-gray" />
        <span className="text-luxury-black font-semibold">Notifikasi</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
            Pusat Informasi
          </span>
          <div className="flex items-center gap-3 mt-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-luxury-black tracking-tight">
              Notifikasi
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-1 rounded-badge bg-luxury-gold text-luxury-black text-xs font-bold">
                {unreadCount > 99 ? '99+' : unreadCount} belum dibaca
              </span>
            )}
          </div>
          <p className="text-sm text-luxury-gray-dark mt-1">
            Semua informasi terbaru mengenai pesanan Anda.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={refreshNotifications}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-btn bg-white border border-outline-variant text-xs font-semibold text-luxury-black hover:border-luxury-gold transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-luxury-gold ${isLoading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>

          <button
            type="button"
            onClick={handleMarkAll}
            disabled={isMarkingAll || unreadCount === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-btn bg-luxury-black text-white text-xs font-semibold hover:bg-primary-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isMarkingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-luxury-gold" />
            ) : (
              <CheckCheck className="w-3.5 h-3.5 text-luxury-gold" />
            )}
            <span>Tandai Semua Dibaca</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-outline-variant/60 pb-4">
        <button
          type="button"
          onClick={() => handleFilterChange(false)}
          className={`px-4 py-2 rounded-btn text-xs font-semibold transition-all ${
            !unreadOnlyFilter
              ? 'bg-luxury-black text-luxury-gold border border-luxury-black'
              : 'bg-white text-luxury-gray-dark hover:text-luxury-black border border-outline-variant'
          }`}
        >
          Semua
        </button>
        <button
          type="button"
          onClick={() => handleFilterChange(true)}
          className={`px-4 py-2 rounded-btn text-xs font-semibold transition-all inline-flex items-center gap-2 ${
            unreadOnlyFilter
              ? 'bg-luxury-black text-luxury-gold border border-luxury-black'
              : 'bg-white text-luxury-gray-dark hover:text-luxury-black border border-outline-variant'
          }`}
        >
          <span>Belum Dibaca</span>
          {unreadCount > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-badge text-[10px] font-bold ${
                unreadOnlyFilter
                  ? 'bg-luxury-gold text-luxury-black'
                  : 'bg-luxury-gray-light text-luxury-black'
              }`}
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 mb-6 rounded-card bg-error-container text-on-error-container text-xs flex items-center justify-between gap-3 border border-error/25">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={refreshNotifications}
            className="px-3 py-1.5 rounded-btn bg-white text-luxury-black font-semibold text-[11px] border border-outline-variant hover:border-luxury-gold shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-4 rounded-card bg-white border border-outline-variant shadow-card animate-pulse flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-btn bg-surface-container-high shrink-0"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-surface-container-high rounded-sm w-1/3"></div>
                <div className="h-3 bg-surface-container-high rounded-sm w-3/4"></div>
                <div className="h-3 bg-surface-container-high rounded-sm w-24"></div>
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center rounded-card bg-white border border-outline-variant shadow-card">
          <div className="w-12 h-12 rounded-btn bg-luxury-gray-light border border-outline-variant flex items-center justify-center text-luxury-gray mx-auto mb-3">
            <Bell className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-luxury-black">
            {unreadOnlyFilter ? 'Tidak ada notifikasi yang belum dibaca' : 'Belum ada notifikasi'}
          </h3>
          <p className="text-xs text-luxury-gray-dark mt-1 max-w-sm mx-auto">
            {unreadOnlyFilter
              ? 'Semua notifikasi pesanan Anda sudah dibaca.'
              : 'Informasi pemesanan, status dapur, dan verifikasi pembayaran akan tampil di sini.'}
          </p>
          {unreadOnlyFilter ? (
            <button
              type="button"
              onClick={() => handleFilterChange(false)}
              className="mt-5 px-4 py-2 rounded-btn bg-luxury-black text-white text-xs font-semibold hover:bg-primary-hover transition-colors"
            >
              Lihat Semua Notifikasi
            </button>
          ) : (
            <Link
              to="/menu"
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-btn bg-luxury-gold text-luxury-black text-xs font-bold hover:bg-luxury-gold-hover transition-colors"
            >
              <span>Jelajahi Menu</span>
            </Link>
          )}
        </div>
      ) : (
        /* Notification List + Pagination */
        <div className="flex flex-col gap-3">
          {notifications.map((item) => (
            <NotificationItem
              key={item.id_notification}
              notification={item}
              onClick={handleItemClick}
            />
          ))}

          {hasMore && (
            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={loadMoreNotifications}
                disabled={isLoadingMore}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-btn bg-white border border-outline-variant text-xs font-semibold text-luxury-black hover:border-luxury-gold transition-colors disabled:opacity-50"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-luxury-gold" />
                    <span>Memuat...</span>
                  </>
                ) : (
                  <span>Muat Lebih Banyak</span>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationPage;
