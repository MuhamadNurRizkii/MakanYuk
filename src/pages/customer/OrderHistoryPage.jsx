import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  Clock, 
  CheckCircle2, 
  Store, 
  QrCode, 
  RotateCcw, 
  ChevronRight, 
  ShoppingBag, 
  AlertCircle,
  ExternalLink,
  X,
  Phone
} from 'lucide-react';

const OrderHistoryPage = () => {
  const location = useLocation();
  const { orders, addToCart, showToast } = useApp();

  const [activeTab, setActiveTab] = useState("Semua");
  const [selectedTicketOrder, setSelectedTicketOrder] = useState(null);

  const tabs = [
    { id: "Semua", label: "Semua Pesanan" },
    { id: "Diproses", label: "Diproses / Siap Ambil" },
    { id: "Selesai", label: "Selesai" }
  ];

  const filteredOrders = orders.filter(order => {
    if (activeTab === "Diproses") {
      return order.status === "Sedang Dimasak" || order.status === "Siap Diambil";
    }
    if (activeTab === "Selesai") {
      return order.status === "Selesai";
    }
    return true;
  });

  const handleReorder = (order) => {
    order.items.forEach(item => {
      addToCart({
        id: item.id || item.menuId || 1,
        name: item.name,
        price: item.price,
        image: item.image,
        category: "Makanan"
      }, item.quantity, {}, item.optionsText || "");
    });
    showToast("Menu pesanan berhasil dimasukkan kembali ke keranjang!");
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 pb-20">
      {/* Page Header */}
      <div className="flex flex-col gap-1 mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-secondary">
          Aktivitas Belanja
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-primary font-headline-md">
          Riwayat Pesanan KantinKita
        </h1>
        <p className="text-sm text-on-surface-variant">
          Pantau status pesanan makananmu secara real-time dan tunjukkan tiket saat mengambil di loket.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-primary-container text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface border border-surface-container'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm">
          <ShoppingBag className="w-12 h-12 text-on-surface-variant mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold text-on-surface">Belum ada pesanan pada tab ini</h3>
          <p className="text-xs text-on-surface-variant mt-1">
            Pesanan makanan dan minuman kampus yang kamu buat akan muncul di sini.
          </p>
          <Link
            to="/menu"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-sm"
          >
            <span>Pesan Makanan Sekarang</span>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredOrders.map((order) => {
            const isReady = order.status === "Siap Diambil";
            const isCooking = order.status === "Sedang Dimasak";
            const isDone = order.status === "Selesai";

            return (
              <div
                key={order.id}
                className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4"
              >
                {/* Header: Order ID, Date, Counter, Status Badge */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-surface-container">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-base text-primary tracking-tight">
                      #{order.id}
                    </span>
                    <span className="text-xs text-on-surface-variant">
                      • {order.orderTime}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline-flex items-center gap-1 text-xs text-on-surface-variant font-medium">
                      <Store className="w-3.5 h-3.5 text-secondary" />
                      {order.counter || "Loket Kantin Utama • Lt. 1"}
                    </span>

                    {/* Status Badge */}
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                        isReady
                          ? 'bg-secondary-fixed text-on-secondary-fixed animate-pulse'
                          : isCooking
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      {isReady && <span className="w-2 h-2 rounded-full bg-secondary"></span>}
                      {isCooking && <Clock className="w-3.5 h-3.5" />}
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-primary" />}
                      <span>{order.status}</span>
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="flex flex-col gap-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image || "/assets/images/img_04.png"}
                          alt={item.name}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-surface-container"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-on-surface truncate">{item.name}</span>
                          <span className="text-on-surface-variant line-clamp-1">
                            {item.quantity}x {item.optionsText ? `• ${item.optionsText}` : ''}
                          </span>
                        </div>
                      </div>

                      <span className="font-bold text-sm text-on-surface shrink-0">
                        Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer: Pickup slot, total price, and action buttons */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-surface-container text-xs">
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>Waktu Pickup: <strong className="text-on-surface">{order.pickupTime}</strong></span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex flex-col text-right">
                      <span className="text-[10px] text-on-surface-variant">Total Pembayaran</span>
                      <span className="text-base font-extrabold text-secondary">
                        Rp {order.total.toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Show Ticket / Reorder buttons */}
                    <button
                      onClick={() => setSelectedTicketOrder(order)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-container text-on-primary font-bold text-xs shadow-sm hover:bg-primary transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Kode Ambil</span>
                    </button>

                    <button
                      onClick={() => handleReorder(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high font-semibold text-xs transition-colors"
                      title="Pesan menu ini lagi"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Pesan Lagi</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ticket Pickup Modal */}
      {selectedTicketOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-inverse-surface/50 backdrop-blur-sm" onClick={() => setSelectedTicketOrder(null)}></div>
          <div className="relative w-full max-w-sm rounded-3xl bg-surface-container-lowest p-6 shadow-2xl border border-surface-container flex flex-col items-center text-center gap-4 z-10 animate-scaleUp">
            <button
              onClick={() => setSelectedTicketOrder(null)}
              className="absolute right-4 top-4 p-1.5 rounded-full text-on-surface-variant hover:bg-surface-container"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center gap-1 pt-2">
              <span className="text-xs uppercase font-bold text-secondary tracking-widest">
                Tiket Pengambilan Makanan
              </span>
              <h3 className="text-3xl font-extrabold text-primary font-display-lg tracking-tight">
                #{selectedTicketOrder.id}
              </h3>
              <span className="text-xs text-on-surface-variant">
                Tunjukkan nomor ini ke kasir / loket kantin
              </span>
            </div>

            {/* Simulated QR & Barcode Card */}
            <div className="w-full p-4 rounded-2xl bg-surface-container border border-surface-container-high flex flex-col items-center gap-2">
              <div className="w-36 h-36 bg-white p-2.5 rounded-xl border border-outline-variant/30 flex items-center justify-center shadow-inner">
                {/* QR Code pattern */}
                <div className="w-full h-full border-2 border-primary p-1.5 flex flex-col justify-between">
                  <div className="flex justify-between">
                    <div className="w-6 h-6 bg-primary rounded-sm"></div>
                    <div className="w-6 h-6 bg-primary rounded-sm"></div>
                  </div>
                  <div className="text-[10px] font-bold text-primary">{selectedTicketOrder.id}</div>
                  <div className="flex justify-between">
                    <div className="w-6 h-6 bg-primary rounded-sm"></div>
                    <div className="w-5 h-5 bg-secondary rounded-sm"></div>
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-on-surface">
                {selectedTicketOrder.counter || "Loket Kantin Utama • Lantai 1"}
              </span>
            </div>

            {/* Order Details Brief */}
            <div className="w-full text-left text-xs text-on-surface-variant flex flex-col gap-1.5 bg-surface-container-low p-3.5 rounded-xl">
              <div className="flex justify-between">
                <span>Pemesan:</span>
                <span className="font-bold text-on-surface">{selectedTicketOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>Waktu Ambil:</span>
                <span className="font-bold text-primary">{selectedTicketOrder.pickupTime}</span>
              </div>
              <div className="flex justify-between">
                <span>Metode Bayar:</span>
                <span className="font-bold text-on-surface">{selectedTicketOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between border-t border-surface-container pt-1.5">
                <span>Total:</span>
                <span className="font-extrabold text-secondary text-sm">Rp {selectedTicketOrder.total.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedTicketOrder(null)}
              className="w-full py-2.5 rounded-xl bg-primary-container text-on-primary text-xs font-bold hover:bg-primary transition-colors"
            >
              Tutup Tiket
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
