import React, { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import NotificationDropdown from './NotificationDropdown';

const NotificationBell = () => {
  const { unreadCount, isEligibleCustomer } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Hanya tampil untuk pelanggan yang sudah login
  if (!isEligibleCustomer) {
    return null;
  }

  const badgeText = unreadCount > 99 ? '99+' : String(unreadCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`relative p-2.5 rounded-btn transition-colors flex items-center justify-center border ${
          isOpen
            ? 'bg-white/10 text-luxury-gold border-luxury-gold/40'
            : 'text-white/85 hover:text-luxury-gold hover:bg-white/10 border-transparent hover:border-white/10'
        }`}
        title="Notifikasi Pesanan"
        aria-label="Notifikasi"
        aria-expanded={isOpen}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[19px] h-[19px] px-1 rounded-badge bg-luxury-gold text-luxury-black text-[10px] font-bold leading-none">
            {badgeText}
          </span>
        )}
      </button>

      {isOpen && <NotificationDropdown onClose={() => setIsOpen(false)} />}
    </div>
  );
};

export default NotificationBell;
