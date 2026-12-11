import toast from "react-hot-toast";
import CounterScreen from "./CounterScreen";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { BrowserQRCodeReader } from "@zxing/browser";
import api from "../api/axiosInstance";

export default function ScanPickup() {
  const navigate = useNavigate();
  const video = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState("Start the camera and point it at the customer’s pickup QR.");
  useEffect(() => {
    if (!scanning) return;
    let closed = false;
    let submitted = false;
    let camera;
    const reader = new BrowserQRCodeReader();
    reader.decodeFromConstraints({ video: { facingMode: { ideal: "environment" } } }, video.current,
      async (result, error, controls) => {
        if (!result || closed || submitted) return;
        submitted = true;
        controls.stop();
        setMessage("Checking pickup…");
        try {
          const { data } = await api.post("/admin/orders/collect", { token: result.getText() });
          if (!closed) {
            toast.success("Order collected · #" + data.orderId.slice(-6));
            navigate("/admin/dashboard/staff", { replace: true });
          }
        } catch (err) {
          if (!closed) setMessage(err.response?.data?.message || "Could not confirm collection. Check the connection and scan again.");
        } finally {
          if (!closed) setScanning(false);
        }
      }).then(controls => {
        camera = controls;
        if (closed) controls.stop();
      }).catch(() => {
        if (closed) return;
        setMessage("Camera unavailable. Open this page over HTTPS or localhost and allow camera access.");
        setScanning(false);
      });
    return () => { closed = true; camera?.stop(); };
  }, [scanning]);
  return <CounterScreen title="Scan pickup QR" back="/admin/dashboard/staff" label="Staff queue">
    <section className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/10 p-5 sm:p-7 shadow-xl">
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-xl bg-gray-950">
        <video ref={video} hidden={!scanning} muted playsInline className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden="true" className="relative w-3/5 aspect-square">
          {["top-0 left-0 border-t-4 border-l-4 rounded-tl-xl", "top-0 right-0 border-t-4 border-r-4 rounded-tr-xl",
            "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-xl", "bottom-0 right-0 border-b-4 border-r-4 rounded-br-xl"].map(side =>
            <span key={side} className={`absolute w-9 h-9 border-[#f6b318] ${side}`} />)}
        </div>
      </div>
      <p role="status" className="my-4 text-sm leading-relaxed text-white/75">{message}</p>
      <button className="w-full rounded-xl bg-[#f6b318] py-3 font-bold text-black hover:brightness-110"
        disabled={message === "Checking pickup…" && scanning}
        onClick={() => { setMessage("Point the camera at the customer’s pickup QR."); setScanning(!scanning); }}>
        {scanning ? "Stop camera" : "Start camera"}
      </button>
    </section>
  </CounterScreen>;
}
