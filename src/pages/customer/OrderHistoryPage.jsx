import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/authContext';
import { getCustomerOrders, formatOrderStatus } from '../../services/orderService';
import { getMenuImageUrl } from '../../services/menuService';
import { 
  Clock, 
  CheckCircle2, 
  Store, 
  QrCode, 
  RotateCcw, 
  ShoppingBag, 
  X,
  Loader2,
  AlertCircle,
  RefreshCw,
  LogIn
} from 'lucide-react';

const OrderHistoryPage = () => {
  const location = useLocation();
  const { addToCart, showToast } = useApp();
  const { session, profile, loading: authLoading } = useAuth();
  const userId = session?.user?.id;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("Semua");
  const [selectedTicketOrder, setSelectedTicketOrder] = useState(null);

  const tabs = [
    { id: "Semua", label: "Semua Pesanan" },
    { id: "Diproses", label: "Diproses / Siap Ambil" },
    { id: "Selesai", label: "Selesai" }
  ];

  // Fetch riwayat pesanan milik pelanggan yang sedang login dari Supabase
  const fetchMyOrders = useCallback(async () => {
    if (!userId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getCustomerOrders();

      const mapped = (data || []).map(o => {
        const details = Array.isArray(o.order_details) ? o.order_details : [];
        const items = details.map(d => {
          const foto = d.menus?.foto || d.foto;
          return {
            id: d.id_menu,
            menuId: d.id_menu,
            name: d.nama_menu_snapshot || "Menu",
            nama_menu: d.nama_menu_snapshot || "Menu",
            price: Number(d.harga_satuan || 0),
            harga: Number(d.harga_satuan || 0),
            quantity: Number(d.jumlah || 1),
            image: foto ? getMenuImageUrl(foto) : "/assets/images/img_04.png",
            notes: d.catatan || ""
          };
        });

        return {
          id: o.kode_order || String(o.id_order),
          kode_order: o.kode_order,
          id_order: o.id_order,
          customerName: profile?.nama || session?.user?.user_metadata?.nama || "Pelanggan",
          pickupTime: o.waktu_pengambilan 
            ? new Date(o.waktu_pengambilan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) 
            : "Segera",
          waktu_pengambilan: o.waktu_pengambilan,
          orderTime: o.tanggal_pesan 
            ? new Date(o.tanggal_pesan).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + new Date(o.tanggal_pesan).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) 
            : "",
          tanggal_pesan: o.tanggal_pesan,
          status: o.status_pesanan,
          status_pesanan: o.status_pesanan,
          status_pembayaran: o.status_pembayaran,
          paymentStatus: o.status_pembayaran,
          paymentMethod: o.metode_pembayaran === 'qris' ? 'QRIS' : o.metode_pembayaran === 'tunai' ? 'Tunai di Kasir' : (o.metode_pembayaran || 'Tunai di Kasir'),
          metode_pembayaran: o.metode_pembayaran,
          counter: "Loket Kantin Utama • Lt. 1",
          notes: o.catatan || "",
          total: Number(o.total_bayar || 0),
          total_bayar: Number(o.total_bayar || 0),
          items: items
        };
      });

      setOrders(mapped);

      // Jika baru saja checkout dan dialihkan ke sini, buka otomatis tiket pesanan baru
      if (location.state?.newOrderId) {
        const found = mapped.find(ord => 
          ord.kode_order === location.state.newOrderId || 
          String(ord.id_order) === String(location.state.newOrderId)
        );
        if (found) {
          setSelectedTicketOrder(found);
        }
      }
    } catch (err) {
      console.error("Gagal mengambil riwayat pesanan pelanggan:", err);
      setError(err.message || "Gagal memuat riwayat pesanan.");
    } finally {
      setLoading(false);
    }
  }, [userId, profile, session, location.state]);

  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  const filteredOrders = orders.filter(order => {
    const s = String(order.status || order.status_pesanan || '').toLowerCase();
    if (activeTab === "Diproses") {
      return s === "menunggu" || s === "diproses" || s === "sedang dimasak" || s === "siap_diambil" || s === "siap diambil";
    }
    if (activeTab === "Selesai") {
      return s === "selesai";
    }
    return true;
  });

  const handleReorder = async (order) => {
    const items = order.items || [];
    if (items.length === 0) {
      showToast("Tidak ada item menu pada pesanan ini.", "error");
      return;
    }

    for (const item of items) {
      await addToCart({
        id: item.id || item.menuId,
        id_menu: item.id || item.menuId,
        nama_menu: item.name,
        harga: item.price,
        foto: item.image
      }, item.quantity, item.notes || "");
    }
  };

  // State jika belum login
  if (!authLoading && !userId) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-3xl bg-secondary-container/30 text-secondary flex items-center justify-center mx-auto mb-4">
          <LogIn className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-on-surface">Masuk untuk Melihat Riwayat</h2>
        <p className="text-sm text-on-surface-variant mt-2 max-w-sm mx-auto">
          Kamu harus login terlebih dahulu untuk melihat daftar pesanan makanan dan tiket loket KantinKita.
        </p>
        <Link
          to="/login"
          state={{ from: '/orders' }}
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-on-primary text-xs font-bold shadow-sm hover:bg-primary-hover transition-colors"
        >
          <LogIn className="w-4 h-4" />
          <span>Masuk ke Akun</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-6 pb-20">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex flex-col gap-1">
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

        <button
          onClick={fetchMyOrders}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-surface-container text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Muat Ulang</span>
        </button>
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

      {/* Error State */}
      {error && (
        <div className="p-4 mb-6 rounded-2xl bg-error-container text-on-error-container text-xs flex items-center justify-between gap-3 border border-error/20">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button 
            onClick={fetchMyOrders}
            className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface font-bold text-[11px] shadow-sm hover:bg-surface-container shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm animate-pulse flex flex-col gap-4">
              <div className="flex justify-between items-center pb-3 border-b border-surface-container">
                <div className="h-5 bg-surface-container rounded w-32"></div>
                <div className="h-6 bg-surface-container rounded-full w-24"></div>
              </div>
              <div className="flex gap-3">
                <div className="w-12 h-12 bg-surface-container rounded-xl"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-surface-container rounded w-1/3"></div>
                  <div className="h-3 bg-surface-container rounded w-1/4"></div>
                </div>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-surface-container">
                <div className="h-4 bg-surface-container rounded w-28"></div>
                <div className="h-8 bg-surface-container rounded-xl w-32"></div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm">
          <ShoppingBag className="w-12 h-12 text-on-surface-variant mx-auto mb-3 opacity-60" />
          <h3 className="text-base font-bold text-on-surface">Belum ada pesanan pada tab ini</h3>
          <p className="text-xs text-on-surface-variant mt-1">
            Pesanan makanan dan minuman kampus yang kamu buat akan muncul di sini.
          </p>
          <Link
            to="/menu"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-sm hover:bg-primary-hover transition-colors"
          >
            <span>Pesan Makanan Sekarang</span>
          </Link>
        </div>
      ) : (
        /* Orders List */
        <div className="flex flex-col gap-4">
          {filteredOrders.map((order) => {
            const s = String(order.status || order.status_pesanan || '').toLowerCase();
            const isReady = s === "siap_diambil" || s === "siap diambil";
            const isCooking = s === "diproses" || s === "sedang dimasak";
            const isDone = s === "selesai";

            return (
              <div
                key={order.id || order.kode_order}
                className="p-5 rounded-3xl bg-surface-container-lowest border border-surface-container shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4"
              >
                {/* Header: Order ID, Date, Counter, Status Badge */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-surface-container">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-base text-primary tracking-tight">
                      #{order.id || order.kode_order}
                    </span>
                    <span className="text-xs text-on-surface-variant">
                      • {order.orderTime || new Date(order.tanggal_pesan || Date.now()).toLocaleDateString('id-ID')}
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
                      <span>{formatOrderStatus(order.status_pesanan || order.status)}</span>
                    </span>
                  </div>
                </div>

                {/* Items List */}
                <div className="flex flex-col gap-3">
                  {(order.items || []).map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image || "/assets/images/img_04.png"}
                          alt={item.name || item.nama_menu}
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-surface-container"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-bold text-sm text-on-surface truncate">{item.name || item.nama_menu}</span>
                          <span className="text-on-surface-variant line-clamp-1">
                            {item.quantity}x @ Rp {Number(item.price || item.harga || 0).toLocaleString('id-ID')}
                            {item.notes ? ` • ${item.notes}` : ''}
                          </span>
                        </div>
                      </div>

                      <span className="font-bold text-sm text-on-surface shrink-0">
                        Rp {((item.price || item.harga || 0) * item.quantity).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer: Pickup slot, total price, and action buttons */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-surface-container text-xs">
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>Waktu Pickup: <strong className="text-on-surface">{order.pickupTime || order.waktu_pengambilan}</strong></span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex flex-col text-right">
                      <span className="text-[10px] text-on-surface-variant">Total Pembayaran</span>
                      <span className="text-base font-extrabold text-secondary">
                        Rp {Number(order.total || order.total_bayar || 0).toLocaleString('id-ID')}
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
                #{selectedTicketOrder.id || selectedTicketOrder.kode_order}
              </h3>
              <span className="text-xs text-on-surface-variant">
                Tunjukkan nomor ini ke kasir / loket kantin
              </span>
            </div>

            {/* Simulated QR & Barcode Card */}
            <div className="w-full p-4 rounded-2xl bg-surface-container border border-surface-container-high flex flex-col items-center gap-2">
              <div className="w-36 h-36 bg-white p-2.5 rounded-xl border border-outline-variant/30 flex items-center justify-center shadow-inner">
                <QrCode className="w-24 h-24 text-primary" />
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
                <span className="font-bold text-primary">{selectedTicketOrder.pickupTime || selectedTicketOrder.waktu_pengambilan}</span>
              </div>
              <div className="flex justify-between">
                <span>Metode Bayar:</span>
                <span className="font-bold text-on-surface">{selectedTicketOrder.paymentMethod || selectedTicketOrder.metode_pembayaran}</span>
              </div>
              <div className="flex justify-between border-t border-surface-container pt-1.5">
                <span>Total:</span>
                <span className="font-extrabold text-secondary text-sm">
                  Rp {Number(selectedTicketOrder.total || selectedTicketOrder.total_bayar || 0).toLocaleString('id-ID')}
                </span>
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
