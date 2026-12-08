"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Bell,
  ExternalLink,
  PackageCheck,
  Check,
  CheckCheck,
} from "lucide-react";
import { io, Socket } from "socket.io-client";
import { toast } from "sonner";
import { getBackendBaseUrl } from "@/lib/utils";
import { useAppDispatch } from "@/redux/hooks/hooks";
import baseApi from "@/redux/api/baseApi";

interface AdminHeaderProps {
  onOpenMobile: () => void;
}

interface OrderNotification {
  id: string;
  orderNumber: string;
  customerName: string;
  total: number;
  createdAt: string;
  read: boolean;
}

const STORAGE_KEY = "xovaar_admin_notifications";

export default function AdminHeader({ onOpenMobile }: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<OrderNotification[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications.slice(0, 30)));
    } catch {
      // ignore storage errors
    }
  }, [notifications]);

  useEffect(() => {
    const socketUrl = getBackendBaseUrl();
    const socket: Socket = io(socketUrl, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socket.on("new-order", (payload: Omit<OrderNotification, "read">) => {
      if (!payload?.id) return;

      setNotifications((prev) => {
        if (prev.some((n) => n.id === payload.id)) return prev;
        return [{ ...payload, read: false }, ...prev].slice(0, 30);
      });

      dispatch(baseApi.util.invalidateTags(["orders", "analytics"]));

      toast.success(`New Order ${payload.orderNumber || ""}`, {
        description: `${payload.customerName} — ৳ ${(payload.total || 0).toLocaleString()}`,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [dispatch]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleNotificationClick = (n: OrderNotification) => {
    markAsRead(n.id);
    setShowNotifications(false);
    router.push("/admin/orders");
  };

  const formatTime = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "Just now";
    }
  };

  const getPageTitle = () => {
    if (pathname === "/admin") return "Dashboard Overview";
    if (pathname.includes("/admin/analytics")) return "Analytics & Reports";
    if (pathname.includes("/admin/products")) return "Product Management";
    if (pathname.includes("/admin/categories")) return "Categories & Sub-Categories";
    if (pathname.includes("/admin/banners")) return "Hero Banners";
    if (pathname.includes("/admin/community")) return "Xovaar Community";
    if (pathname.includes("/admin/blogs")) return "Blog Management";
    if (pathname.includes("/admin/orders")) return "Order Management";
    if (pathname.includes("/admin/users")) return "User & Customer Management";
    if (pathname.includes("/admin/settings")) return "Settings & Admin Profile";
    return "Admin Panel";
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-neutral-200/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between shadow-2xs">
      {/* Left: Mobile menu button & breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded text-neutral-600 hover:text-black hover:bg-neutral-100 transition-colors cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight">
            {getPageTitle()}
          </h1>
          <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 font-medium">
            <span>Admin</span>
            <span>/</span>
            <span className="text-[#166534] font-semibold">
              {pathname.replace("/admin", "").replace("/", "") || "overview"}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Actions, Notifications, Store shortcut */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* View Store Shortcut */}
        <Link
          href="/"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-black border border-neutral-300 hover:border-neutral-900 px-3 py-1.5 rounded transition-all"
        >
          <span>Live Store</span>
          <ExternalLink size={12} />
        </Link>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-full text-neutral-600 hover:text-black hover:bg-neutral-100 transition-colors relative cursor-pointer"
            aria-label="View notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-[#166534] text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowNotifications(false)}
              />
              <div className="absolute right-0 mt-2 w-84 bg-white border border-neutral-200 shadow-xl rounded-md z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-3 bg-neutral-50 border-b border-neutral-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                    Notifications ({unreadCount})
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-[10px] text-[#166534] hover:underline font-semibold cursor-pointer inline-flex items-center gap-1"
                    >
                      <CheckCheck size={12} />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div className="divide-y divide-neutral-100 max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-8 px-4 text-center text-xs text-neutral-400">
                      No new order notifications yet.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`p-3 transition-colors flex items-start gap-3 cursor-pointer ${
                          n.read
                            ? "bg-white hover:bg-neutral-50"
                            : "bg-[#f0fdf4]/70 hover:bg-[#f0fdf4]"
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                            n.read
                              ? "text-neutral-500 bg-neutral-100"
                              : "text-emerald-700 bg-emerald-100"
                          }`}
                        >
                          <PackageCheck size={14} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-xs line-clamp-1 ${
                              n.read
                                ? "font-medium text-neutral-600"
                                : "font-bold text-neutral-900"
                            }`}
                          >
                            New order {n.orderNumber} received
                          </p>
                          <p className="text-[11px] text-neutral-500 mt-0.5 line-clamp-1">
                            {n.customerName} &bull; ৳ {(n.total || 0).toLocaleString()}
                          </p>
                          <p className="text-[10px] text-neutral-400 mt-0.5">
                            {formatTime(n.createdAt)}
                          </p>
                        </div>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(n.id);
                            }}
                            title="Mark as read"
                            className="p-1 text-[#166534] hover:bg-emerald-100 rounded transition-colors shrink-0 cursor-pointer"
                          >
                            <Check size={13} />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="p-2 border-t border-neutral-100 text-center bg-neutral-50/50">
                  <Link
                    href="/admin/orders"
                    onClick={() => setShowNotifications(false)}
                    className="text-[11px] font-bold text-[#166534] hover:underline"
                  >
                    View All Orders &rarr;
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Admin Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-neutral-200">
          <div className="w-8 h-8 rounded-full bg-[#111827] text-white font-bold flex items-center justify-center text-xs">
            SA
          </div>
          <div className="hidden md:block text-left">
            <span className="block text-xs font-bold text-neutral-900 leading-tight">
              Admin
            </span>
            <span className="block text-[10px] text-neutral-500 font-medium">
              Super Admin
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
