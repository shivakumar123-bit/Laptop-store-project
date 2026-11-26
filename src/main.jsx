
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";

import "./index.css";

import App from "./App";
import { StoreProvider } from "./context/StoreContext";

import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";
import ImageFallback from "./components/ImageFallback/ImageFallback";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <StoreProvider>
          <ImageFallback>
            <App />
          </ImageFallback>
        </StoreProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
