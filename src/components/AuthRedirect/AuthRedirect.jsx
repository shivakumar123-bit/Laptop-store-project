
import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const REDIRECT_STORAGE_KEY = "laptophub_redirect_after_login";

const REDIRECT_BASE_URL = "http://laptophub.local";

function isValidRedirectPath(path) {
  if (typeof path !== "string") {
    return false;
  }

  // Only allow internal paths.
  if (!path.startsWith("/") || path.startsWith("//")) {
    return false;
  }

  // Reject backslashes and control characters.
  if (path.includes("\\") || /[\u0000-\u001f\u007f]/.test(path)) {
    return false;
  }

  try {
    const parsedUrl = new URL(path, REDIRECT_BASE_URL);

    return parsedUrl.origin === REDIRECT_BASE_URL;
  } catch {
    return false;
  }
}

export function LoginRedirect({ children }) {
  const location = useLocation();

  useEffect(() => {
    const requestedPath = location.state?.from;

    if (isValidRedirectPath(requestedPath)) {
      sessionStorage.setItem(
        REDIRECT_STORAGE_KEY,
        requestedPath
      );
    }
  }, [location.state]);

  return children;
}

export function HomeRedirect({ children }) {
  const navigate = useNavigate();

  useEffect(() => {
    const requestedPath = sessionStorage.getItem(
      REDIRECT_STORAGE_KEY
    );

    if (!requestedPath) {
      return;
    }

    // Remove the stored path whether valid or invalid.
    sessionStorage.removeItem(REDIRECT_STORAGE_KEY);

    if (isValidRedirectPath(requestedPath)) {
      navigate(requestedPath, { replace: true });
    }
  }, [navigate]);

  return children;
}
