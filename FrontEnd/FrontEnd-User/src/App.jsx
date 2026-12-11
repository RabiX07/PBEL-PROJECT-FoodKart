import { NotificationProvider } from "./context/NotificationContext";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import { BrowserRouter, Routes, Navigate, Outlet, Route } from "react-router";
import HomePage from "./pages/HomePage";
import { Toaster } from "react-hot-toast";
import Login from "./pages/Auth/Login";
import Signup from "./pages/Auth/Signup";
import DashBoard from "./pages/DashBoard";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications.jsx";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />

          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route element={<NotificationProvider><Outlet /></NotificationProvider>}>
          <Route path="/dashboard" element={<DashBoard />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/notifications" element={<Notifications />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" reverseOrder={false} />
    </>
  );
}

export default App;
