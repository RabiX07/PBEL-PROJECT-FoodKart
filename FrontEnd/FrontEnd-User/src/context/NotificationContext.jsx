import { useNavigate } from "react-router";
import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api from "../api/axiosInstance";
const Context = createContext(null);
export function NotificationProvider({ children }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  useEffect(() => {
    let active = true;
    let version = 0;
    let readyIds = new Set();
    const collected = new Set();
    function announce(id) {
      if (!active || !id || collected.has(id)) return;
      collected.add(id);
      toast.success("Order collected · #" + id.slice(-6), { id: "collected-" + id });
      navigate("/dashboard", { replace: true });
    }
    async function refresh() {
      const request = ++version;
      try {
        const { data } = await api.get("/notifications");
        if (!active || request !== version) return;
        const current = data.notifications.filter(n => !collected.has(n.orderId?._id));
        const ids = new Set(current.map(n => n.orderId._id));
        for (const id of readyIds) if (!ids.has(id)) announce(id);
        readyIds = ids;
        setNotifications(current);
      } catch (error) {
        if (active && error.response?.status === 401) window.location.replace("/login");
      }
    }
    const socket = io(import.meta.env.VITE_SOCKET_URL || (import.meta.env.PROD ? "https://pbel-project-foodkart.onrender.com" : window.location.origin), {
      auth: async done => {
        try { done((await api.post("/users/socket-ticket")).data); }
        catch { done({}); }
      }
    });
    refresh();
    socket.on("connect", refresh);
    socket.on("order-ready", () => { toast.success("Your order is ready. Open Notifications for pickup."); refresh(); });
    socket.on("order-collected", ({ orderId }) => {
      ++version;
      readyIds.delete(orderId);
      setNotifications(prev => prev.filter(n => n.orderId?._id !== orderId));
      announce(orderId);
      refresh();
    });
    const timer = setInterval(refresh, 5000);
    window.addEventListener("focus", refresh);
    return () => { active = false; socket.disconnect(); clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, []);
  async function markAsRead(id) {
    try {
      await api.patch("/notifications/" + id + "/read");
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch { toast.error("Could not mark notification as read."); }
  }
  async function markAllAsRead() {
    try {
      await api.patch("/notifications/read-all");
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch { toast.error("Could not mark notifications as read."); }
  }
  return <Context.Provider value={{ notifications, unreadCount: notifications.filter(n => !n.isRead).length, markAsRead, markAllAsRead }}>{children}</Context.Provider>;
}
export const useNotifications = () => useContext(Context);
