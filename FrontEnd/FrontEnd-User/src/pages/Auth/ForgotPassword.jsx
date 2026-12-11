import { useState } from "react";
import { Link, useNavigate } from "react-router";
import api from "../../api/axiosInstance";
import toast from "react-hot-toast";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      const { data } = await api.post("/users/password-reset/" + (sent ? "confirm" : "request"), { ...fields, email });
      if (sent) { toast.success(data.message); navigate("/login", { replace: true }); }
      else { setSent(true); setMessage(data.message); }
    } catch (error) { setMessage(error.response?.data?.message || "Request failed. Please try again."); }
    finally { setBusy(false); }
  }
  const input = "block w-full bg-gray-800 rounded p-3";
  return <main className="min-h-screen bg-gray-900 text-white px-5 py-12">
    <form onSubmit={submit} className="max-w-md mx-auto space-y-5">
      <Link to="/login">← Back to sign in</Link>
      <h1 className="text-3xl font-bold">Reset password</h1>
      <label className="block">Account email<input className={input} type="email" required readOnly={sent} value={email} onChange={e => setEmail(e.target.value)} /></label>
      {sent && <><label className="block">Code from email<input className={input} name="code" required autoComplete="one-time-code" /></label>
        <label className="block">New password<input className={input} name="password" type="password" minLength={8} required autoComplete="new-password" /></label></>}
      <button disabled={busy} className="bg-yellow-400 text-black rounded px-4 py-2">{sent ? "Update password" : "Email reset code"}</button>
      {sent && <button type="button" className="ml-4" onClick={() => { setSent(false); setMessage(""); }}>Request another code</button>}
      <p role="status">{message}</p>
    </form>
  </main>;
}
