"use client";

import React, { useState } from "react";
import { Search, ExternalLink, Inbox, AlertCircle } from "lucide-react";

interface DataTableProps {
  sheetName: string;
  data: any[];
  isLoading: boolean;
  error: string | null;
}

export default function DataTable({ sheetName, data, isLoading, error }: DataTableProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Helper: Format to Indonesian Rupiah (IDR)
  const formatRupiah = (value: any): string => {
    if (value === null || value === undefined || value === "") return "-";
    const num = typeof value === "number" ? value : parseFloat(value);
    if (isNaN(num)) return String(value);
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Helper: Format standard numbers with thousands separators
  const formatNumber = (value: any): string => {
    if (value === null || value === undefined || value === "") return "-";
    const num = typeof value === "number" ? value : parseFloat(value);
    if (isNaN(num)) return String(value);
    return new Intl.NumberFormat("id-ID").format(num);
  };

  // Helper: Format Date strings nicely (e.g. YYYY-MM-DD -> DD MMM YYYY)
  const formatDate = (val: any): string => {
    if (!val) return "-";
    const dateStr = String(val);
    // Matches YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || /^\d{4}-\d{2}-\d{2}T/.test(dateStr)) {
      try {
        const d = new Date(dateStr);
        if (!isNaN(d.getTime())) {
          return new Intl.DateTimeFormat("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }).format(d);
        }
      } catch (e) {}
    }
    return dateStr;
  };

  // Helper: Check if the column is a currency field
  const isCurrencyColumn = (header: string): boolean => {
    const h = header.toLowerCase();
    return (
      h.includes("harga") ||
      h.includes("nominal") ||
      h.includes("tagihan") ||
      h.includes("bayar") ||
      h.includes("piutang") ||
      h.includes("saldo")
    );
  };

  // Helper: Detect URLs
  const isUrl = (value: any): boolean => {
    if (typeof value !== "string") return false;
    return value.startsWith("http://") || value.startsWith("https://");
  };

  // Helper: Render beautiful status badges based on values
  const renderStatusBadge = (value: any) => {
    const text = String(value).trim();
    const lower = text.toLowerCase();

    // Success / Healthy / Paid statuses
    if (["lunas", "aman", "aktif", "success", "selesai", "masuk"].includes(lower)) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          {text}
        </span>
      );
    }

    // Warning / Attention / Partially Paid / Process statuses
    if (
      ["perlu perhatian", "dp", "sebagian", "proses", "pending", "selisih"].includes(lower) ||
      lower.includes("perhatian")
    ) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          {text}
        </span>
      );
    }

    // Danger / Unpaid / Out / Cancelled statuses
    if (
      ["belum lunas", "kritis", "kosong", "batal", "error", "keluar"].includes(lower) ||
      lower.includes("belum")
    ) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
          {text}
        </span>
      );
    }

    // Fallback status badge
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
        {text}
      </span>
    );
  };

  // Helper: Format and render cells dynamically based on the header configurations
  const renderCell = (header: string, value: any) => {
    if (value === null || value === undefined || value === "") {
      return <span className="text-zinc-600">-</span>;
    }

    if (isUrl(value)) {
      return (
        <a
          href={value}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-amber-500 hover:text-amber-400 hover:underline font-medium transition-colors"
        >
          <span>Lihat Bukti</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      );
    }

    if (header.toLowerCase().includes("status")) {
      return renderStatusBadge(value);
    }

    if (isCurrencyColumn(header)) {
      return <span className="font-semibold text-zinc-200">{formatRupiah(value)}</span>;
    }

    if (header.toLowerCase().includes("tanggal")) {
      return <span className="text-zinc-300">{formatDate(value)}</span>;
    }

    // Numeric matching
    const numHeaders = ["jumlah", "stok", "loyang", "sisa", "masuk", "terjual", "selisih", "awal", "produksi", "keluar", "fisik"];
    if (numHeaders.some((h) => header.toLowerCase().includes(h))) {
      const isSelisih = header.toLowerCase().includes("selisih");
      const num = typeof value === "number" ? value : parseFloat(value);
      if (!isNaN(num)) {
        if (isSelisih) {
          if (num > 0) {
            return <span className="text-emerald-400 font-medium">+{formatNumber(num)}</span>;
          } else if (num < 0) {
            return <span className="text-red-400 font-medium">{formatNumber(num)}</span>;
          }
        }
        return <span className="text-zinc-300 font-medium">{formatNumber(num)}</span>;
      }
    }

    return <span className="text-zinc-300">{String(value)}</span>;
  };

  // Headers are resolved from the keys of the first object dynamically
  const headers = data.length > 0 ? Object.keys(data[0]) : [];

  // Client-side quick filter logic
  const filteredData = data.filter((row) =>
    Object.values(row).some((val) =>
      String(val).toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  return (
    <div className="w-full space-y-6">
      {/* Table Top Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-900 shadow-md">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Data {sheetName}
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            {isLoading
              ? "Menghubungkan ke Google Sheets..."
              : `Ditemukan ${filteredData.length} records ${
                  searchQuery ? `(filter dari ${data.length})` : ""
                }`}
          </p>
        </div>

        {/* Search bar */}
        {!error && data.length > 0 && (
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              placeholder={`Cari di sheet ${sheetName}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus:border-amber-500 text-sm text-zinc-100 pl-10 pr-4 py-2.5 rounded-xl transition-colors placeholder-zinc-500 outline-none focus:ring-1 focus:ring-amber-500/20"
            />
          </div>
        )}
      </div>

      {/* Main Table Content */}
      <div className="bg-zinc-950 rounded-2xl border border-zinc-900 overflow-hidden shadow-xl">
        {/* Error State */}
        {error && (
          <div className="p-8 text-center flex flex-col items-center justify-center">
            <div className="p-3 bg-red-500/10 text-red-500 rounded-2xl border border-red-500/20 mb-4 animate-bounce">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-white text-lg">Terjadi Kesalahan</h3>
            <p className="text-zinc-400 text-sm max-w-md mt-1">{error}</p>
          </div>
        )}

        {/* Loading / Skeleton State */}
        {!error && isLoading && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-900 bg-zinc-900/40">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <th key={i} className="px-6 py-4">
                      <div className="h-4 bg-zinc-800 rounded-md w-24 animate-pulse" />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5, 6].map((rowIdx) => (
                  <tr key={rowIdx} className="border-b border-zinc-900/50">
                    {[1, 2, 3, 4, 5].map((colIdx) => (
                      <td key={colIdx} className="px-6 py-4">
                        <div className="h-4 bg-zinc-800/60 rounded-md w-full animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Data Presentation State */}
        {!error && !isLoading && (
          <>
            {filteredData.length === 0 ? (
              // Empty State
              <div className="py-16 text-center flex flex-col items-center justify-center">
                <div className="p-4 bg-zinc-900/80 border border-zinc-800 text-zinc-500 rounded-3xl mb-4">
                  <Inbox className="h-8 w-8" />
                </div>
                <h3 className="font-bold text-white text-lg">Tidak Ada Data</h3>
                <p className="text-zinc-500 text-sm mt-1 max-w-xs">
                  {searchQuery
                    ? "Tidak ada data yang cocok dengan kata kunci pencarian Anda."
                    : `Belum ada record data untuk sheet "${sheetName}".`}
                </p>
              </div>
            ) : (
              // Table Render
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm text-zinc-300">
                  <thead>
                    <tr className="border-b border-zinc-900 bg-zinc-900/30">
                      {headers.map((header) => (
                        <th
                          key={header}
                          className="px-6 py-4 font-semibold text-zinc-200 tracking-wider whitespace-nowrap"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-900/50">
                    {filteredData.map((row, rowIdx) => (
                      <tr
                        key={rowIdx}
                        className="hover:bg-zinc-900/30 transition-colors duration-150"
                      >
                        {headers.map((header) => (
                          <td
                            key={header}
                            className="px-6 py-4 align-middle whitespace-nowrap"
                          >
                            {renderCell(header, row[header])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
