import { Link } from "react-router";

export default function CounterScreen({ title, children, back = "/admin/dashboard", label = "Dashboard" }) {
  return <main className="min-h-screen bg-gray-950 text-white bg-[radial-gradient(ellipse_at_top_right,#342b19_0%,transparent_52%)]">
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <Link className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-[#f6b318]" to={back}>← {label}</Link>
      <h1 className="mt-5 mb-7 border-l-4 border-[#f6b318] pl-4 text-3xl sm:text-4xl font-bold tracking-tight">{title}</h1>
      {children}
    </div>
  </main>;
}
