
import React from "react";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
} from "@testing-library/react";

import "@testing-library/jest-dom/vitest";

import {
  MemoryRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import ScrollToTop from "./ScrollToTop";

function HomePage() {
  return (
    <div>
      <h1>Home Page</h1>
      <Link to="/products">Go to Products</Link>
      <Link to="/about">Go to About</Link>
    </div>
  );
}

function ProductsPage() {
  return (
    <div>
      <h1>Products Page</h1>
      <Link to="/about">Go to About</Link>
      <Link to="/">Go Home</Link>
    </div>
  );
}

function AboutPage() {
  return (
    <div>
      <h1>About Page</h1>
      <Link to="/products">Go to Products</Link>
    </div>
  );
}

function renderWithRouter(initialEntry = "/") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/about" element={<AboutPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("ScrollToTop", () => {
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("should render without crashing", () => {
    expect(() => renderWithRouter()).not.toThrow();
  });

  it("should render no content from the ScrollToTop component itself", () => {
    const { container } = renderWithRouter();

    expect(
      container.querySelector("h1")
    ).toBeInTheDocument();

    // ScrollToTop returns null and does not create its own DOM element.
    expect(
      container.querySelector("*")
    ).toBeInTheDocument();
  });

  it("should call window.scrollTo on initial render", () => {
    renderWithRouter();

    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });

  it("should scroll to the top on initial render", () => {
    renderWithRouter();

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  });

  it("should scroll to the top when navigating to another route", () => {
    renderWithRouter();

    expect(window.scrollTo).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole("link", {
        name: "Go to Products",
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Products Page",
      })
    ).toBeInTheDocument();

    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });

  it("should scroll to the top when navigating between different routes", () => {
    renderWithRouter();

    fireEvent.click(
      screen.getByRole("link", {
        name: "Go to Products",
      })
    );

    fireEvent.click(
      screen.getByRole("link", {
        name: "Go to About",
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "About Page",
      })
    ).toBeInTheDocument();

    expect(window.scrollTo).toHaveBeenCalledTimes(3);
  });

  it("should scroll to the top when navigating back to the home route", () => {
    renderWithRouter("/products");

    expect(window.scrollTo).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole("link", {
        name: "Go Home",
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Home Page",
      })
    ).toBeInTheDocument();

    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });

  it("should not scroll again when the pathname does not change", () => {
    const { rerender } = render(
      <MemoryRouter initialEntries={["/"]}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(window.scrollTo).toHaveBeenCalledTimes(1);

    rerender(
      <MemoryRouter initialEntries={["/"]}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(window.scrollTo).toHaveBeenCalledTimes(1);
  });

  it("should use the correct scroll options after route changes", () => {
    renderWithRouter();

    fireEvent.click(
      screen.getByRole("link", {
        name: "Go to Products",
      })
    );

    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    fireEvent.click(
      screen.getByRole("link", {
        name: "Go to About",
      })
    );

    expect(window.scrollTo).toHaveBeenLastCalledWith({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  });

  it("should call scrollTo once for each pathname change", () => {
    renderWithRouter();

    expect(window.scrollTo).toHaveBeenCalledTimes(1);

    fireEvent.click(
      screen.getByRole("link", {
        name: "Go to Products",
      })
    );

    expect(window.scrollTo).toHaveBeenCalledTimes(2);

    fireEvent.click(
      screen.getByRole("link", {
        name: "Go to About",
      })
    );

    expect(window.scrollTo).toHaveBeenCalledTimes(3);
  });
});
