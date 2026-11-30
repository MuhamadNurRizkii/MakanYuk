import { supabase } from "../lib/supabaseClient";

export const subscribeToSellerOrders = (onOrderChange) => {
  const channel = supabase
    .channel("seller-orders-realtime")

    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "orders",
      },
      (payload) => {
        console.log("Perubahan pesanan diterima:", payload);

        onOrderChange?.(payload);
      },
    )

    .subscribe((status, error) => {
      if (status === "SUBSCRIBED") {
        console.log("Realtime pesanan berhasil terhubung.");
      }

      if (status === "CHANNEL_ERROR") {
        console.error("Realtime channel error:", error);
      }

      if (status === "TIMED_OUT") {
        console.error("Realtime connection timeout.");
      }
    });

  // Fungsi untuk menghentikan subscription
  return () => {
    supabase.removeChannel(channel);
  };
};
