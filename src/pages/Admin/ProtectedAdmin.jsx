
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

  return (
    <>
      <button
        type="button"
        onClick={handleLogout}
        title="Logout from admin"
        style={{
          position: "fixed",
          right: "22px",
          bottom: "22px",
          zIndex: 2000,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "11px 16px",
          border: 0,
          borderRadius: "8px",
          background: "#dc4545",
          color: "#fff",
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: "0 4px 14px rgba(0,0,0,.15)",
        }}
      >
        <i className="bi bi-box-arrow-right"></i>
        Admin Logout
      </button>

      <Admin />
    </>
  );
}

export default ProtectedAdmin;
