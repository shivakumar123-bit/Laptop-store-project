import { Navigate, useNavigate } from "react-router-dom";
import Admin from "./Admin";

function ProtectedAdmin() {
  const navigate = useNavigate();

  const isAdminAuthenticated =
    sessionStorage.getItem("laptophub_admin_authenticated") === "true";

  const handleLogout = () => {
    sessionStorage.removeItem("laptophub_admin_authenticated");
    navigate("/admin/login", { replace: true });
  };

  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Admin onLogout={handleLogout} />;
}

export default ProtectedAdmin;
