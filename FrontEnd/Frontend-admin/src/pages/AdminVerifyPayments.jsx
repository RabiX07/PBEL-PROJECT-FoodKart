import { useEffect, useState } from "react";
import CounterScreen from "./CounterScreen";
import api from "../api/axiosInstance";

export default function AdminVerifyPayments() {
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [paying, setPaying] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setMessage("Looking up unpaid orders…");
      try {
        const { data } = await api.get("/admin/orders/pending-payments", { params: { email: email.trim() }, signal: controller.signal });
        if (controller.signal.aborted) return;
        setOrders(data.orders);
        setMessage(data.orders.length ? "" : "No orders awaiting counter payment for this email.");
      } catch (error) {
        if (!controller.signal.aborted) setMessage(error.response?.data?.message || "Lookup failed. Try again.");
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [email, revision]);
  async function paid(id) {
    setPaying(id);
    try {
      await api.patch("/admin/orders/" + id + "/payment");
      setOrders(current => current.filter(o => o._id !== id));
      setMessage("Payment recorded. Order added to the staff queue.");
    } catch (error) { setMessage(error.response?.data?.message || "Payment confirmation failed. Refresh the results."); }
    finally { setPaying(""); }
  }
  return <CounterScreen title="Verify counter payment">
    <section className="rounded-2xl bg-white/10 border border-white/10 shadow-xl p-5 sm:p-7">
      <label htmlFor="customer-email" className="block font-semibold">Customer email</label>
      <p className="text-sm text-white/60 my-2">Find this customer’s orders awaiting cash payment.</p>
      <div className="flex flex-col sm:flex-row gap-3">
        <input id="customer-email" type="email" disabled={!!paying} placeholder="name@example.com"
          className="min-w-0 flex-1 rounded-xl border border-white/15 bg-gray-950/70 px-4 py-3 focus:outline-[#f6b318]"
          value={email} onChange={e => { setEmail(e.target.value); setOrders([]); setMessage(""); }} />
        <button disabled={!email.trim() || !!paying} className="rounded-xl bg-white/10 px-5 py-3 font-semibold hover:bg-white/20 disabled:opacity-50"
          onClick={() => setRevision(r => r + 1)}>Refresh results</button>
      </div>
      <p role="status" className="text-amber-200 text-sm empty:hidden mt-3">{message}</p>
    </section>
    {orders.length > 0 && <h2 className="mt-8 mb-3 text-xl font-semibold">Pending payments ({orders.length})</h2>}
    <div className="grid gap-4 sm:grid-cols-2">
      {orders.map(order => <article key={order._id} className="flex flex-col rounded-2xl border border-white/10 bg-white/10 p-5 shadow-lg">
        <h3 className="text-lg font-bold">Order #{order._id.slice(-6)}</h3>
        <p className="text-sm text-white/55">{new Date(order.orderDate).toLocaleString()}</p>
        <ul className="my-4 flex-1 space-y-2 border-y border-white/10 py-3">
          {order.items.map(item => <li key={item._id} className="flex justify-between gap-3"><span>{item.productId?.name || "Menu item"}</span><span>× {item.quantity}</span></li>)}
        </ul>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-white/65">Amount due <strong className="block text-2xl text-white">₹{order.totalAmount}</strong></p>
          <button className="rounded-xl bg-[#f6b318] px-5 py-3 font-bold text-black disabled:opacity-50" disabled={!!paying} onClick={() => paid(order._id)}>
            {paying === order._id ? "Recording…" : "Mark paid"}
          </button>
        </div>
      </article>)}
    </div>
  </CounterScreen>;
}
