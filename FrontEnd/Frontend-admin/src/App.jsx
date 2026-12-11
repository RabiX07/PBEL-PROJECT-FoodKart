import RoleGate from "./pages/RoleGate";
import ScanPickup from "./pages/ScanPickup";
import { useState } from "react";
import { BrowserRouter, Routes, Navigate, Route } from "react-router";
import HomePage from "./pages/HomePage.jsx";
import AdminLogin from "./pages/Auth/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import ManagerDashboard from "./pages/ManagerDashboard.jsx";
import StaffDashboard from "./pages/StaffDashboard.jsx";
import DashboardRedirect from "./pages/DashboardRedirect.jsx";
import AdminOrders from "./pages/AdminOrderPage.jsx";
import AdminMenu from "./pages/AdminMenu.jsx";
import AdminVerifyPayments from "./pages/AdminVerifyPayments.jsx";
import CreateStaff from "./pages/CreateStaff.jsx";
import { Toaster } from "react-hot-toast";
function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      {/* ⭐ Toast provider (must be at root) */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#f6b318",
            color: "#111",
            fontWeight: "600",
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route element={<AdminDashboard />}>
            <Route path="/admin/dashboard" element={<DashboardRedirect />} />
            <Route element={<RoleGate roles={["manager", "superadmin"]} />}>
              <Route path="/admin/dashboard/manager" element={<ManagerDashboard />} />
              <Route path="/admin/orders" element={<AdminOrders />} />
              <Route path="/admin/menu" element={<AdminMenu />} />
              <Route path="/admin/verify-payments" element={<AdminVerifyPayments />} />
            </Route>
            <Route element={<RoleGate roles={["superadmin"]} />}>
              <Route path="/admin/create-staff" element={<CreateStaff />} />
            </Route>
            <Route element={<RoleGate roles={["staff"]} />}>
              <Route path="/admin/dashboard/staff" element={<StaffDashboard />} />
              <Route path="/admin/scan-pickup" element={<ScanPickup />} />
            </Route>
          </Route>
          <Route path="/admin/verify-payment" element={<Navigate to="/admin/verify-payments" replace />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
