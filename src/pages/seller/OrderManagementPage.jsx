import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { 
  ShoppingBag, 
  Search, 
  Clock, 
  CheckCircle2, 
  Phone, 
  User, 
  ChevronRight
} from 'lucide-react';

const OrderManagementPage = () => {
  const { orders, updateOrderStatus } = useApp();

  const [activeTab, setActiveTab] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');

  const tabs = [
    { id: 'Semua', label: 'Semua Pesanan' },
    { id: 'Dimasak', label: 'Perlu Dimasak' },
    { id: 'Siap', label: 'Siap Diambil' },
    { id: 'Selesai', label: 'Selesai' }
  ];

  const filteredOrders = orders.filter(order => {
    const status = order.status || order.status_pesanan;
    // Tab filter
    if (activeTab === 'Dimasak' && status !== 'Sedang Dimasak') return false;
    if (activeTab === 'Siap' && status !== 'Siap Diambil') return false;
    if (activeTab === 'Selesai' && status !== 'Selesai') return false;

    // Search filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchId = (order.id || order.kode_order || '').toLowerCase().includes(q);
      const matchName = (order.customerName || '').toLowerCase().includes(q);
      const matchPhone = (order.customerPhone || '').toLowerCase().includes(q);
      if (!matchId && !matchName && !matchPhone) return false;
    }

    return true;
  });

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-secondary">
          Dapur & Pickup
        </span>
        <h1 className="text-2xl font-bold text-primary font-headline-md mt-0.5">
          Kelola Pesanan Masuk
        </h1>
        <p className="text-xs text-on-surface-variant">
          Perbarui status hidangan saat dimasak dan siap diambil di counter kantin kampus.
        </p>
      </div>

      {/* Tabs & Search Bar */}
      <div className="p-4 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nomor tiket #KTK... atau nama pemesan"
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Order Cards List */}
      {filteredOrders.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm">
          <ShoppingBag className="w-12 h-12 text-on-surface-variant mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold text-on-surface">Tidak ada pesanan pada filter ini</h3>
          <p className="text-xs text-on-surface-variant mt-1">
            Pesanan baru dari mahasiswa akan muncul secara otomatis di sini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredOrders.map((order) => {
            const orderId = order.id || order.kode_order;
            const status = order.status || order.status_pesanan;
            const isCooking = status === "Sedang Dimasak";
            const isReady = status === "Siap Diambil";
            const isDone = status === "Selesai";

            return (
              <div
                key={orderId}
                className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col gap-4 hover:shadow-md transition-shadow"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-surface-container">
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/seller/orders/${orderId}`}
                      className="text-base font-extrabold text-primary hover:underline tracking-tight"
                    >
                      #{orderId}
                    </Link>
                    <span className="text-xs text-on-surface-variant">
                      • {order.orderTime || new Date(order.tanggal_pesan || Date.now()).toLocaleTimeString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-secondary flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Pickup: {order.pickupTime || order.waktu_pengambilan}</span>
                    </span>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        isReady
                          ? 'bg-secondary-fixed text-on-secondary-fixed animate-pulse'
                          : isCooking
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                </div>

                {/* Customer Info & Items */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                  {/* Customer Brief */}
                  <div className="md:col-span-4 flex flex-col gap-1.5 p-3.5 rounded-2xl bg-surface-container-low border border-surface-container">
                    <div className="flex items-center gap-1.5 font-bold text-on-surface">
                      <User className="w-3.5 h-3.5 text-primary" />
                      <span>{order.customerName}</span>
                    </div>
                    {order.customerPhone && (
                      <a
                        href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary font-semibold hover:underline mt-1"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{order.customerPhone} (Chat WA)</span>
                      </a>
                    )}
                    <span className="text-[11px] text-on-surface-variant font-medium pt-1">
                      Bayar: <strong className="text-on-surface">{order.paymentMethod || order.metode_pembayaran}</strong> ({order.paymentStatus || order.status_pembayaran || 'Lunas'})
                    </span>
                  </div>

                  {/* Items Detailed List */}
                  <div className="md:col-span-8 flex flex-col gap-2">
                    <div className="flex flex-col gap-1.5">
                      {(order.items || []).map((it, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-surface-container-low">
                          <div className="flex items-center gap-2.5">
                            <img src={it.image || it.foto || "/assets/images/img_04.png"} alt={it.name || it.nama_menu} className="w-9 h-9 rounded-lg object-cover" />
                            <div className="flex flex-col">
                              <span className="font-bold text-on-surface">{it.quantity}x {it.name || it.nama_menu}</span>
                              {it.notes && (
                                <span className="text-[10px] text-on-surface-variant">Catatan: {it.notes}</span>
                              )}
                            </div>
                          </div>
                          <span className="font-bold text-on-surface">
                            Rp {((it.price || it.harga || 0) * it.quantity).toLocaleString('id-ID')}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.notes && (
                      <div className="p-2 rounded-xl bg-secondary-fixed/30 text-secondary text-[11px] font-medium">
                        Catatan Khusus: "{order.notes}"
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Actions Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-surface-container text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-on-surface-variant">Total Pesanan:</span>
                    <span className="text-base font-extrabold text-secondary">
                      Rp {Number(order.total || order.total_bayar || 0).toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status updater buttons */}
                    {isCooking && (
                      <button
                        onClick={() => updateOrderStatus(orderId, 'Siap Diambil')}
                        className="px-4 py-2 rounded-xl bg-secondary-container text-on-secondary-container font-bold hover:bg-secondary hover:text-on-secondary transition-colors"
                      >
                        Tandai Siap Diambil
                      </button>
                    )}

                    {isReady && (
                      <button
                        onClick={() => updateOrderStatus(orderId, 'Selesai')}
                        className="px-4 py-2 rounded-xl bg-primary-container text-on-primary font-bold hover:bg-primary transition-colors flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Pesanan Diserahkan / Selesai</span>
                      </button>
                    )}

                    {isDone && (
                      <span className="px-3 py-1.5 rounded-xl bg-surface-container text-primary font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Telah Diambil</span>
                      </span>
                    )}

                    <Link
                      to={`/seller/orders/${orderId}`}
                      className="px-3.5 py-2 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high font-semibold transition-colors flex items-center gap-1"
                    >
                      <span>Lihat Rincian</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderManagementPage;
