import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axiosInstance from "../api/axiosInstance";
import { Link, useSearchParams } from "react-router";

export default function Orders() {
  const PRIMARY_YELLOW = "#f6b318";

  const [params, setParams] = useSearchParams();
  const history = params.get("tab") === "completed";
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await axiosInstance.get("/orders/my-orders");

        if (res.data.success) {
          setOrders(res.data.orders);
        }

      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
    const timer = setInterval(fetchOrders, 5000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="text-white text-center mt-20 text-2xl">
        Loading Orders...
      </div>
    );
  }

  const visible = orders.filter(order => {
    const collected = [order.status, order.orderState].some(value =>
      ["completed", "collected", "delivered"].includes(value?.toLowerCase()));
    return history === collected;
  });
  return (
    <div className="min-h-screen bg-gray-900 relative text-white">

      <div className="relative z-10 max-w-5xl mx-auto p-4 sm:p-6 md:p-10">

        {/* Header */}
        <div className="flex justify-between items-center mb-6 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold">Your orders</h1>
          
        </div>

        <div className="inline-flex bg-white/10 rounded-xl p-1 mb-6">
          {["active", "completed"].map(tab => {
            const selected = (tab === "completed") === history;
            return <button key={tab} aria-pressed={selected}
              onClick={() => setParams(tab === "completed" ? { tab } : {})}
              className={`px-4 py-2 rounded-lg font-semibold ${selected ? "bg-[#f6b318] text-black" : "text-white/70"}`}>
              {tab === "active" ? "Active Orders" : "Completed Orders"}
            </button>;
          })}
        </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-4 mb-12"
          >
            {visible.length === 0 ? (
              <div className="text-white/60">{history ? "No collected orders yet." : "No active orders."}</div>
            ) : (
              visible.map((order) => (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="bg-white/10 backdrop-blur-xl p-4 sm:p-6 rounded-2xl shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                    <div>
                      <h3 className="text-lg font-semibold break-words">
                        Order #{order._id.slice(-6)}
                      </h3>
                      <p className="text-white/60 text-sm break-words">
                        {new Date(order.orderDate).toLocaleString()}
                      </p>
                    </div>

                    <div
                      className="px-4 py-1 rounded-full font-semibold text-black"
                      style={{ backgroundColor: PRIMARY_YELLOW }}
                    >
                      {history ? "Collected" : order.status === "Pending Payment" ? "Placed · pay at counter" : order.orderState === "Processing" ? "Active · preparing" : order.orderState}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-white/80">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex min-w-0 items-center gap-3">
                        <img
                          src={item.productId?.imageUrl}
                          alt={item.productId?.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <span className="min-w-0 break-words">
                          {item.productId?.name} × {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 font-bold text-lg">
                    Total: ₹{order.totalAmount}
                  </div>
                </motion.div>
              ))
            )}
            <Link to="/dashboard" className="text-white/70 mt-3 hover:underline block text-center mx-auto">
            ← Back to Dashboard
          </Link>
          </motion.div>
      </div>
    </div>
  );
}