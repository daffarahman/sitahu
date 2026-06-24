"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import DataTable from "@/components/DataTable";
import { SheetName } from "@/components/types";
import { RefreshCw, Calendar, User } from "lucide-react";

export default function DashboardPage() {
  const [selectedSheet, setSelectedSheet] = useState<SheetName>("Produk");
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<string>("");

  const fetchData = async (sheetName: SheetName) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/sheets/${encodeURIComponent(sheetName)}`);
      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setData(result || []);
    } catch (err: any) {
      console.error("Error loading sheet data:", err);
      setError(err.message || "Gagal mengambil data dari server. Pastikan koneksi internet stabil.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData(selectedSheet);
  }, [selectedSheet]);

  // Keep a live/formatted date for dashboard header
  useEffect(() => {
    const d = new Date();
    setCurrentTime(
      new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(d)
    );
  }, []);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-zinc-950 text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        selectedSheet={selectedSheet}
        onSelectSheet={(sheet) => setSelectedSheet(sheet)}
      />

      {/* Main Dashboard Content Area */}
      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Top Header Card */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 bg-zinc-950 p-6 rounded-2xl border border-zinc-900 shadow-md">
          <div>
            <div className="flex items-center gap-2 text-amber-500 font-semibold text-sm uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Sistem Informasi Pabrik Tahu
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight mt-1">
              Dashboard Operasional
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Data terintegrasi langsung dari spreadsheet utama secara realtime.
            </p>
          </div>

          {/* Quick info badges */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-medium text-zinc-300">
              <Calendar className="h-4 w-4 text-amber-500" />
              <span>{currentTime || "Loading..."}</span>
            </div>

            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs font-medium text-zinc-300">
              <User className="h-4 w-4 text-amber-500" />
              <span>Admin Pabrik</span>
            </div>

            <button
              onClick={() => fetchData(selectedSheet)}
              disabled={isLoading}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 active:scale-95 disabled:opacity-55 text-black font-semibold text-xs rounded-xl px-4 py-2.5 shadow-md shadow-amber-500/10 transition-all cursor-pointer hover:shadow-amber-500/20"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </header>

        {/* Dynamic Table Visualization */}
        <section className="transition-all duration-300">
          <DataTable
            sheetName={selectedSheet}
            data={data}
            isLoading={isLoading}
            error={error}
          />
        </section>
      </main>
    </div>
  );
}
