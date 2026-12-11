import { Navigate, Outlet, useOutletContext } from "react-router";
export default function RoleGate({ roles }) {
  const context = useOutletContext();
  if (!roles.includes(context.admin.role)) return <Navigate to="/admin/dashboard" replace />;
  return <Outlet context={context} />;
}
