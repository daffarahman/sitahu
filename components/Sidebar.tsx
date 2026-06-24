"use client";

import React, { useState } from "react";
import {
  Package,
  Receipt,
  Database,
  History,
  Users,
  BarChart3,
  TrendingUp,
  Factory,
  Menu,
  X,
} from "lucide-react";
import { SheetName, SidebarItem } from "./types";

interface SidebarProps {
  selectedSheet: SheetName;
  onSelectSheet: (sheet: SheetName) => void;
}

const sidebarItems: SidebarItem[] = [
  { name: "Produk", label: "Daftar Produk", icon: Package },
  { name: "Pengeluaran Operasional", label: "Pengeluaran Operasional", icon: Receipt },
  { name: "Log Bahan Baku", label: "Log Bahan Baku", icon: Database },
  { name: "Log Transaksi", label: "Log Transaksi", icon: History },
  { name: "Piutang Pelanggan", label: "Piutang Pelanggan", icon: Users },
  { name: "Stok Harian", label: "Stok Harian", icon: BarChart3 },
  { name: "Cashflow", label: "Cashflow Keuangan", icon: TrendingUp },
];

export default function Sidebar({ selectedSheet, onSelectSheet }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="flex items-center justify-between bg-zinc-950 border-b border-zinc-900 p-4 md:hidden text-white w-full sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-2 rounded-xl text-black shadow-md">
            <Factory className="h-5 w-5" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            Sistem Tahu SM
          </span>
        </div>
        <button
          onClick={toggleSidebar}
          aria-label="Toggle Navigation Menu"
          className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition-colors focus:outline-none"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 md:w-72 bg-zinc-950 border-r border-zinc-900 flex flex-col justify-between transform transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:sticky h-screen`}
      >
        {/* Header/Logo Section */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-2.5 rounded-xl text-black shadow-lg shadow-amber-500/10">
              <Factory className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-white">
                Sistem Tahu SM
              </h1>
              <p className="text-xs text-zinc-500">Internal Dashboard v1.0</p>
            </div>
          </div>
          
          <div className="h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent my-4" />

          {/* Navigation Links */}
          <nav className="space-y-1.5 mt-6">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = selectedSheet === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    onSelectSheet(item.name);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                    isActive
                      ? "bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-inner"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 border border-transparent"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? "text-amber-500" : "text-zinc-500 group-hover:text-zinc-300"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-500 shadow-md shadow-amber-500" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Info */}
        <div className="p-6">
          <div className="bg-zinc-900/40 border border-zinc-900/80 rounded-xl p-4 text-center">
            <p className="text-xs text-zinc-500 font-medium">Status Database</p>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] text-zinc-400 font-semibold tracking-wide uppercase">
                Google Sheets Live
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
