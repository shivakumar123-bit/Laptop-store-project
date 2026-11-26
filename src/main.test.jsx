
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* -------------------------------------------------------
   SHARED MOCKS
------------------------------------------------------- */

const { mockCreateRoot, mockRender } = vi.hoisted(() => ({
  mockCreateRoot: vi.fn(),
  mockRender: vi.fn(),
}));

/* -------------------------------------------------------
   MODULE MOCKS
------------------------------------------------------- */

vi.mock("react-dom/client", () => ({
  default: {
    createRoot: mockCreateRoot,
  },
}));

vi.mock("react-router-dom", () => ({
  BrowserRouter: function MockBrowserRouter({ children }) {
    return children;
  },
}));

vi.mock("./App", () => ({
  default: function MockApp() {
    return null;
  },
}));

vi.mock("./context/StoreContext", () => ({
  StoreProvider: function MockStoreProvider({ children }) {
    return children;
  },
}));

vi.mock("./components/ErrorBoundary/ErrorBoundary", () => ({
  default: function MockErrorBoundary({ children }) {
    return children;
  },
}));

vi.mock("./components/ImageFallback/ImageFallback", () => ({
  default: function MockImageFallback({ children }) {
    return children;
  },
}));

vi.mock("bootstrap/dist/css/bootstrap.min.css", () => ({}));
vi.mock("bootstrap-icons/font/bootstrap-icons.css", () => ({}));
vi.mock("./index.css", () => ({}));

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

async function loadMain() {
  await import("./main.jsx");
}

function getRenderedTree() {
  expect(mockRender).toHaveBeenCalledTimes(1);
  return mockRender.mock.calls[0][0];
}

function expectComponent(element, componentName) {
  expect(element).toBeDefined();
  expect(element.type.name).toBe(componentName);

  return element.props.children;
}

/* -------------------------------------------------------
   TEST SETUP
------------------------------------------------------- */

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();

  document.body.innerHTML = '<div id="root"></div>';

  mockCreateRoot.mockReturnValue({
    render: mockRender,
  });
});

/* -------------------------------------------------------
   MAIN ENTRY POINT TESTS
------------------------------------------------------- */

describe("Main Entry Point (main.jsx)", () => {
  it("creates the React root element", async () => {
    await loadMain();

    expect(mockCreateRoot).toHaveBeenCalledTimes(1);

    expect(mockCreateRoot).toHaveBeenCalledWith(
      document.getElementById("root")
    );
  });

  it("renders the React application", async () => {
    await loadMain();

    expect(mockRender).toHaveBeenCalledTimes(1);
  });

  it("renders the application inside React.StrictMode", async () => {
    await loadMain();

    const renderedElement = getRenderedTree();

    expect(renderedElement.type).toBe(React.StrictMode);
  });

  it("wraps the application with ErrorBoundary", async () => {
    await loadMain();

    const renderedElement = getRenderedTree();

    const errorBoundary = renderedElement.props.children;

    expectComponent(errorBoundary, "MockErrorBoundary");
  });

  it("wraps the application with BrowserRouter", async () => {
    await loadMain();

    const renderedElement = getRenderedTree();

    const errorBoundary = renderedElement.props.children;
    const browserRouter = errorBoundary.props.children;

    expectComponent(browserRouter, "MockBrowserRouter");
  });

  it("wraps the application with StoreProvider", async () => {
    await loadMain();

    const renderedElement = getRenderedTree();

    const errorBoundary = renderedElement.props.children;
    const browserRouter = errorBoundary.props.children;
    const storeProvider = browserRouter.props.children;

    expectComponent(storeProvider, "MockStoreProvider");
  });

  it("wraps the application with ImageFallback", async () => {
    await loadMain();

    const renderedElement = getRenderedTree();

    const errorBoundary = renderedElement.props.children;
    const browserRouter = errorBoundary.props.children;
    const storeProvider = browserRouter.props.children;
    const imageFallback = storeProvider.props.children;

    expectComponent(imageFallback, "MockImageFallback");
  });

  it("renders App inside ImageFallback", async () => {
    await loadMain();

    const renderedElement = getRenderedTree();

    const errorBoundary = renderedElement.props.children;
    const browserRouter = errorBoundary.props.children;
    const storeProvider = browserRouter.props.children;
    const imageFallback = storeProvider.props.children;

    const app = imageFallback.props.children;

    expect(app.type.name).toBe("MockApp");
  });

  it("uses the correct provider nesting order", async () => {
    await loadMain();

    let element = getRenderedTree();

    expect(element.type).toBe(React.StrictMode);

    element = expectComponent(
      element.props.children,
      "MockErrorBoundary"
    );

    element = expectComponent(
      element,
      "MockBrowserRouter"
    );

    element = expectComponent(
      element,
      "MockStoreProvider"
    );

    element = expectComponent(
      element,
      "MockImageFallback"
    );

    expect(element.type.name).toBe("MockApp");
  });

  it("does not render when root creation fails", async () => {
    mockCreateRoot.mockImplementationOnce(() => {
      throw new Error("Root creation failed");
    });

    await expect(loadMain()).rejects.toThrow(
      "Root creation failed"
    );

    expect(mockCreateRoot).toHaveBeenCalledTimes(1);
    expect(mockRender).not.toHaveBeenCalled();
  });

  it("passes the root element to createRoot when it exists", async () => {
    const rootElement = document.getElementById("root");

    await loadMain();

    expect(mockCreateRoot).toHaveBeenCalledWith(rootElement);
    expect(mockRender).toHaveBeenCalledTimes(1);
  });

  it("passes null to createRoot when the root element is missing", async () => {
    document.body.innerHTML = "";

    await loadMain();

    expect(mockCreateRoot).toHaveBeenCalledTimes(1);
    expect(mockCreateRoot).toHaveBeenCalledWith(null);
  });
});
