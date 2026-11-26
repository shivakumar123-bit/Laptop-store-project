import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useStore } from "../../context/StoreContext";

function RequireAuth({ children }) {
  const location = useLocation();
  const { isAuthenticated } = useStore();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          message: "Please log in to access this page.",
        }}
      />
    );
  }

  return children;
}

export default RequireAuth;