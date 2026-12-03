import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import {
  getMenus,
  deleteMenu as deleteMenuService,
  updateMenu as updateMenuService,
  getMenuImageUrl,
} from "../../services/menuService";
import { getCategories } from "../../services/categoryService";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  UtensilsCrossed,
  AlertTriangle,
  RotateCcw,
  Loader2,
} from "lucide-react";

const MenuManagementPage = () => {
  const { setMenus, fetchMenus, showToast } = useApp();

  const [menuList, setMenuList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("Semua");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Menu dan Kategori dari Supabase
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Ambil kategori dan menu secara paralel
      const [categoriesData, menusData] = await Promise.allSettled([
        getCategories(),
        getMenus(),
      ]);

      if (categoriesData.status === "fulfilled") {
        setCategories(categoriesData.value);
      } else {
        console.warn("Gagal mengambil kategori:", categoriesData.reason);
      }

      if (menusData.status === "fulfilled") {
        setMenuList(menusData.value);
        // Sinkronisasi data ke AppContext agar customer/dashboard juga terupdate
        setMenus(menusData.value);
      } else {
        throw menusData.reason;
      }
    } catch (err) {
      console.error("Gagal memuat menu:", err);
      setError(err.message || "Gagal mengambil daftar menu dari database.");
      setMenuList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter menu berdasarkan search dan kategori terpilih
  const filteredMenus = useMemo(() => {
    return menuList.filter((item) => {
      // Filter kategori
      if (selectedCategoryId !== "Semua") {
        const itemCatId = item.id_kategori || item.categories?.id_kategori;
        if (String(itemCatId) !== String(selectedCategoryId)) return false;
      }

      // Filter search
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const name = (item.nama_menu || item.name || "").toLowerCase();
        const desc = (item.deskripsi || item.description || "").toLowerCase();
        return name.includes(q) || desc.includes(q);
      }

      return true;
    });
  }, [menuList, selectedCategoryId, searchTerm]);

  // Toggle ketersediaan menu (tersedia: true/false)
  const handleToggleAvailability = async (item) => {
    const itemId = item.id_menu || item.id;
    const currentAvailable = item.tersedia ?? item.available ?? true;
    const nextAvailable = !currentAvailable;

    setActionLoadingId(itemId);
    try {
      // Panggil updateMenu di menuService
      await updateMenuService(itemId, {
        id_kategori: item.id_kategori || item.categories?.id_kategori,
        nama_menu: item.nama_menu || item.name,
        deskripsi: item.deskripsi || item.description || "",
        harga: Number(item.harga || item.price),
        stok: Number(item.stok ?? item.stock ?? 0),
        tersedia: nextAvailable,
      });

      // Update local state
      setMenuList((prev) =>
        prev.map((m) => {
          if ((m.id_menu || m.id) === itemId) {
            return { ...m, tersedia: nextAvailable, available: nextAvailable };
          }
          return m;
        }),
      );

      // Update AppContext
      if (fetchMenus) {
        fetchMenus();
      }

      showToast(
        `Status menu diubah ke ${nextAvailable ? "Tersedia" : "Habis"}`,
      );
    } catch (err) {
      console.error("Gagal mengubah ketersediaan menu:", err);
      showToast(
        err.message || "Gagal mengubah status ketersediaan menu.",
        "error",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Hapus menu
  const handleDelete = async (id) => {
    setIsDeleting(true);
    try {
      await deleteMenuService(id);

      // Update local state
      setMenuList((prev) => prev.filter((m) => (m.id_menu || m.id) !== id));
      // Update AppContext
      if (fetchMenus) {
        fetchMenus();
      }

      showToast("Menu berhasil dihapus!", "info");
      setDeleteConfirmId(null);
    } catch (err) {
      console.error("Gagal menghapus menu:", err);
      showToast(err.message || "Gagal menghapus menu.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  // Helper untuk resolve gambar menu
  const resolveImage = (foto) => {
    return getMenuImageUrl(foto) || "/assets/images/img_04.png";
  };

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-luxury-gold">
            Katalog Restoran
          </span>
          <h1 className="text-2xl font-bold text-luxury-black tracking-tight mt-0.5">
            Kelola Menu Restoran
          </h1>
          <p className="text-xs text-luxury-gray-dark">
            Atur daftar hidangan, harga, ketersediaan porsi, dan stok menu.
          </p>
        </div>

        <Link
          to="/seller/menu/add"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-btn bg-luxury-gold text-luxury-black font-bold text-xs hover:bg-luxury-gold-hover transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Menu Baru</span>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama menu..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-surface-container-low border border-outline-variant/30 text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none">
          <button
            key="semua"
            type="button"
            onClick={() => setSelectedCategoryId("Semua")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategoryId === "Semua"
                ? "bg-primary-container text-on-primary shadow-sm"
                : "bg-surface-container text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id_kategori}
              type="button"
              onClick={() => setSelectedCategoryId(cat.id_kategori)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                String(selectedCategoryId) === String(cat.id_kategori)
                  ? "bg-primary-container text-on-primary shadow-sm"
                  : "bg-surface-container text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {cat.nama_kategori}
            </button>
          ))}
        </div>
      </div>

      {/* Content States: Loading, Error, Empty, List */}
      {loading ? (
        <div className="p-12 text-center rounded-2xl bg-surface-container-lowest border border-surface-container">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
          <p className="text-xs text-on-surface-variant">
            Memuat data menu dari database...
          </p>
        </div>
      ) : error ? (
        <div className="p-12 text-center rounded-2xl bg-surface-container-lowest border border-surface-container">
          <AlertTriangle className="w-10 h-10 text-error mx-auto mb-2 opacity-80" />
          <h3 className="text-base font-bold text-on-surface">
            Gagal memuat menu
          </h3>
          <p className="text-xs text-on-surface-variant mt-1 mb-4">{error}</p>
          <button
            type="button"
            onClick={fetchData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Coba Lagi</span>
          </button>
        </div>
      ) : filteredMenus.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-surface-container-lowest border border-surface-container">
          <UtensilsCrossed className="w-12 h-12 text-on-surface-variant mx-auto mb-3 opacity-50" />
          <h3 className="text-base font-bold text-on-surface">
            Belum ada menu yang terdaftar
          </h3>
          <p className="text-xs text-on-surface-variant mt-1">
            {menuList.length === 0
              ? "Katalog menu kantin masih kosong. Tambahkan hidangan pertama sekarang."
              : "Tidak ada menu yang sesuai dengan kata kunci atau kategori yang dipilih."}
          </p>
          {menuList.length === 0 && (
            <Link
              to="/seller/menu/add"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Menu Pertama</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container text-on-surface-variant font-bold border-b border-surface-container">
                <tr>
                  <th className="p-4">Foto & Nama Menu</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Harga</th>
                  <th className="p-4">Sisa Stok</th>
                  <th className="p-4 text-center">Status Ketersediaan</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {filteredMenus.map((item) => {
                  const itemId = item.id_menu || item.id;
                  const isAvailable = item.tersedia ?? item.available ?? true;
                  const categoryName =
                    item.categories?.nama_kategori ||
                    item.category ||
                    "Makanan";
                  const imageUrl = resolveImage(item.foto || item.image);
                  const isToggling = actionLoadingId === itemId;

                  return (
                    <tr
                      key={itemId}
                      className="hover:bg-surface-container-low/60 transition-colors"
                    >
                      {/* Photo & Name */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={imageUrl}
                            alt={item.nama_menu || item.name}
                            onError={(e) => {
                              e.target.src = "/assets/images/img_04.png";
                            }}
                            className="w-12 h-12 rounded-xl object-cover border border-surface-container shrink-0"
                          />
                          <div className="flex flex-col min-w-0">
                            <span className="font-bold text-sm text-on-surface truncate">
                              {item.nama_menu || item.name}
                            </span>
                            <span className="text-[11px] text-on-surface-variant line-clamp-1">
                              {item.deskripsi ||
                                item.description ||
                                "Tidak ada deskripsi"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-md bg-surface-container text-on-surface-variant font-medium">
                          {categoryName}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="p-4 font-bold text-secondary text-sm">
                        Rp{" "}
                        {Number(item.harga || item.price || 0).toLocaleString(
                          "id-ID",
                        )}
                      </td>

                      {/* Stock */}
                      <td className="p-4 text-on-surface font-medium">
                        {item.stok ?? item.stock ?? 0} porsi
                      </td>

                      {/* Availability Toggle */}
                      <td className="p-4 text-center">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => handleToggleAvailability(item)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-badge text-[11px] font-bold transition-colors disabled:opacity-50 ${
                            isAvailable
                              ? "bg-success-container text-on-success-container hover:opacity-90"
                              : "bg-error-container text-error hover:opacity-90"
                          }`}
                        >
                          {isToggling ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${isAvailable ? "bg-success" : "bg-error"}`}
                            ></span>
                          )}
                          <span>{isAvailable ? "Tersedia" : "Habis"}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/seller/menu/${itemId}/edit`}
                            className="p-2 rounded-lg text-primary hover:bg-primary-fixed/30 transition-colors"
                            title="Edit Menu"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(itemId)}
                            className="p-2 rounded-lg text-error hover:bg-error-container/30 transition-colors"
                            title="Hapus Menu"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm"
            onClick={() => !isDeleting && setDeleteConfirmId(null)}
          ></div>
          <div className="relative w-full max-w-sm rounded-3xl bg-surface-container-lowest p-6 shadow-xl border border-surface-container flex flex-col items-center text-center gap-3 z-10 animate-scaleUp">
            <div className="w-12 h-12 rounded-btn bg-error-container text-error flex items-center justify-center mb-1">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-luxury-black">
              Hapus Menu Ini?
            </h3>
            <p className="text-xs text-luxury-gray-dark">
              Menu yang dihapus tidak akan lagi muncul di katalog pemesanan
              pelanggan.
            </p>
            <div className="flex items-center gap-3 w-full mt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => handleDelete(deleteConfirmId)}
                className="flex-1 py-2.5 rounded-xl bg-error text-on-error text-xs font-bold hover:bg-error/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <span>Ya, Hapus</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManagementPage;
