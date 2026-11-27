'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { Transaksi } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { getPendingTableOrdersAction } from '@/app/actions/self-service';
import { playPendingTableOrderSound } from '@/lib/audio';
import { formatRupiah } from '@/lib/utils';
import { 
  Bell, 
  Coffee, 
  X, 
  Banknote, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import BayarTunaiMejaModal from './BayarTunaiMejaModal';
import { toast } from 'sonner';

interface PendingTableOrdersBellProps {
  cabangId: string;
  activeShiftId: string;
  onOpenReceipt: (trx: Transaksi) => void;
}

export default function PendingTableOrdersBell({
  cabangId,
  activeShiftId,
  onOpenReceipt,
}: PendingTableOrdersBellProps) {
  const [orders, setOrders] = useState<Transaksi[]>([]);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedOrder, setSelectedOrder] = useState<Transaksi | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const processedRef = useRef<Set<string>>(new Set());
  const isInitialLoadRef = useRef<boolean>(true);

  // Load daftar pesanan meja yang menunggu bayar tunai
  const fetchOrders = async () => {
    try {
      const res = await getPendingTableOrdersAction(cabangId);
      if (res.success && res.orders) {
        setOrders(res.orders);

        if (isInitialLoadRef.current) {
          // Pertama kali halaman dibuka: simpan riwayat id transaksi lama agar tidak berbunyi ulang saat reload
          for (const o of res.orders) {
            processedRef.current.add(o.id);
          }
          isInitialLoadRef.current = false;
        } else {
          // Polling berkala: jika terdeteksi pesanan meja baru yang belum diproses, bunyikan nada lonceng meja!
          for (const o of res.orders) {
            if (!processedRef.current.has(o.id)) {
              processedRef.current.add(o.id);
              try {
                playPendingTableOrderSound();
              } catch {}
              toast.warning(`🔔 Pesanan Meja ${o.nomor_meja || '-'} Menunggu Bayar Tunai!`, {
                description: `${o.nama_pelanggan || 'Pelanggan'} · ${formatRupiah(o.total)}`,
                duration: 8000,
              });
            }
          }
        }
      }
    } catch {
      // Abaikan error jaringan sesaat
    }
  };

  useEffect(() => {
    fetchOrders();

    // Inisialisasi Realtime Listener Supabase
    const supabase = createClient();
    const channel = supabase
      .channel('pending-table-cash-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transaksi',
          filter: `cabang_id=eq.${cabangId}`,
        },
        async (payload: any) => {
          const row = payload.new;
          if (!row) {
            fetchOrders();
            return;
          }

          if (row.sumber_pesanan === 'self_service') {
            if (row.status === 'menunggu_bayar') {
              // Jika pesanan belum pernah dibunyikan loncengnya
              if (!processedRef.current.has(row.id)) {
                processedRef.current.add(row.id);
                try {
                  playPendingTableOrderSound();
                } catch {}
                toast.warning(`🔔 Pesanan Meja ${row.nomor_meja || '-'} Menunggu Bayar Tunai!`, {
                  description: `${row.nama_pelanggan || 'Pelanggan'} · ${formatRupiah(row.total)}`,
                  duration: 8000,
                });
              }
              fetchOrders();
            } else if (row.status === 'lunas' || row.status === 'batal') {
              // Hapus dari list jika sudah diselesaikan / dibatalkan
              setOrders((prev) => prev.filter((o) => o.id !== row.id));
              if (selectedOrder?.id === row.id) {
                setSelectedOrder(null);
              }
            }
          }
        }
      )
      .subscribe();

    // Backup Polling setiap 4 detik untuk memastikan respon cepat
    const timer = setInterval(fetchOrders, 4000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(timer);
    };
  }, [cabangId]);

  // Klik di luar dropdown untuk menutup popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const count = orders.length;

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Tombol Lonceng di Kanan Atas POS */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`relative inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition shadow-xs ${
          count > 0
            ? 'bg-amber-100/90 text-amber-950 border-2 border-amber-500 hover:bg-amber-200 shadow-amber-900/10'
            : 'bg-stone-100 text-stone-600 border border-stone-200 hover:bg-stone-200 hover:text-stone-900'
        }`}
        title="Pesanan Meja yang Perlu Dibayar Tunai"
      >
        <div className="relative">
          <Bell className={`w-4 h-4 ${count > 0 ? 'text-amber-800 animate-bounce' : 'text-stone-500'}`} />
          {count > 0 && (
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600"></span>
            </span>
          )}
        </div>

        <span className="hidden sm:inline">Pesanan Meja Tunai</span>

        {count > 0 ? (
          <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white font-mono text-[10px] font-black">
            {count}
          </span>
        ) : (
          <span className="text-[10px] font-mono text-stone-400">0</span>
        )}
      </button>

      {/* Popover Dropdown Notifikasi */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-stone-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Header Popover */}
          <div className="p-3.5 sm:p-4 bg-stone-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-amber-600 text-white">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-extrabold text-xs sm:text-sm">Pesanan Meja (Bayar Tunai)</h4>
                <p className="text-[10px] text-stone-400">
                  {count > 0 ? `${count} pesanan menunggu pembayaran` : 'Semua pesanan meja telah lunas'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 text-stone-400 hover:text-white rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* List Pesanan Menunggu Pembayaran */}
          <div className="max-h-80 overflow-y-auto divide-y divide-stone-100 p-2">
            {count === 0 ? (
              <div className="py-8 text-center space-y-2 text-stone-400">
                <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center mx-auto text-stone-400">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
                <p className="text-xs font-semibold text-stone-600">
                  Tidak Ada Pesanan Meja Pending
                </p>
                <p className="text-[11px] text-stone-400 max-w-xs mx-auto">
                  Jika pelanggan memesan di meja dan QRIS offline, notifikasi bayar tunai akan muncul di sini.
                </p>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => {
                    setSelectedOrder(ord);
                    setIsOpen(false);
                  }}
                  className="p-3 rounded-2xl hover:bg-amber-50/70 border border-transparent hover:border-amber-200 transition cursor-pointer space-y-2 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-amber-800 text-amber-100 text-[11px] font-black font-mono">
                        MEJA {ord.nomor_meja || '-'}
                      </span>
                      <span className="font-extrabold text-xs text-stone-900 group-hover:text-amber-900 transition">
                        {ord.nama_pelanggan || 'Pelanggan'}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Perlu Bayar
                    </span>
                  </div>

                  {/* Ringkasan Item Pesanan */}
                  <div className="text-[11px] text-stone-500 space-y-0.5 pl-1">
                    {ord.items?.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="truncate pr-2">
                          {it.jumlah}x {it.nama_produk}
                        </span>
                        <span className="font-mono text-stone-700">{formatRupiah(it.subtotal)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Footer Tagihan & Tombol Aksi */}
                  <div className="flex items-center justify-between pt-1 border-t border-stone-100 text-xs">
                    <div>
                      <span className="text-[10px] text-stone-400 uppercase font-semibold">Total: </span>
                      <span className="font-mono font-black text-stone-900 text-sm">
                        {formatRupiah(ord.total)}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-600 text-white text-[11px] font-bold shadow-2xs group-hover:bg-amber-600 transition"
                    >
                      <Banknote className="w-3.5 h-3.5" />
                      <span>Terima Bayar</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Modal Eksekusi Pembayaran Tunai Kasir */}
      {selectedOrder && (
        <BayarTunaiMejaModal
          order={selectedOrder}
          activeShiftId={activeShiftId}
          onClose={() => setSelectedOrder(null)}
          onSuccess={(updatedTrx) => {
            setSelectedOrder(null);
            fetchOrders();
            // Buka struk transaksi agar kasir bisa mencetak nota jika dibutuhkan
            onOpenReceipt(updatedTrx);
          }}
        />
      )}
    </div>
  );
}
