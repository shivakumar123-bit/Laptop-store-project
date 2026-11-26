
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./MainLayout";

import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import MobileBottomNav from "../components/MobileBottomNav/MobileBottomNav";

// Mock layout components to test MainLayout independently.
vi.mock("../components/Navbar/Navbar", () => ({
  default: vi.fn(() => (
    <header data-testid="navbar">Navbar Content</header>
  )),
}));

vi.mock("../components/Footer/Footer", () => ({
  default: vi.fn(() => (
    <footer data-testid="footer">Footer Content</footer>
  )),
}));

vi.mock("../components/MobileBottomNav/MobileBottomNav", () => ({
  default: vi.fn(() => (
    <nav data-testid="mobile-bottom-nav">
      Mobile Bottom Navigation
    </nav>
  )),
}));

function TestPage() {
  return <main data-testid="outlet-content">Outlet Page Content</main>;
}

function renderMainLayout(initialEntry = "/") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="*" element={<TestPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe("MainLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  describe("rendering", () => {
    it("should render the MainLayout component", () => {
      renderMainLayout();

      expect(screen.getByTestId("navbar")).toBeInTheDocument();
      expect(screen.getByTestId("footer")).toBeInTheDocument();
      expect(
        screen.getByTestId("mobile-bottom-nav")
      ).toBeInTheDocument();
    });

    it("should render the Navbar component", () => {
      renderMainLayout();

      expect(screen.getByTestId("navbar")).toHaveTextContent(
        "Navbar Content"
      );
    });

    it("should render the Footer component", () => {
      renderMainLayout();

      expect(screen.getByTestId("footer")).toHaveTextContent(
        "Footer Content"
      );
    });

    it("should render the MobileBottomNav component", () => {
      renderMainLayout();

      expect(
        screen.getByTestId("mobile-bottom-nav")
      ).toHaveTextContent("Mobile Bottom Navigation");
    });

    it("should render the Outlet content", () => {
      renderMainLayout();

      expect(screen.getByTestId("outlet-content")).toBeInTheDocument();
      expect(screen.getByText("Outlet Page Content")).toBeInTheDocument();
    });
  });

  describe("component order", () => {
    it("should render Navbar before the Outlet content", () => {
      const { container } = renderMainLayout();

      const navbar = screen.getByTestId("navbar");
      const outlet = screen.getByTestId("outlet-content");

      expect(
        navbar.compareDocumentPosition(outlet) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });

    it("should render Outlet content before Footer", () => {
      renderMainLayout();

      const outlet = screen.getByTestId("outlet-content");
      const footer = screen.getByTestId("footer");

      expect(
        outlet.compareDocumentPosition(footer) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });

    it("should render Footer before MobileBottomNav", () => {
      renderMainLayout();

      const footer = screen.getByTestId("footer");
      const mobileNav = screen.getByTestId("mobile-bottom-nav");

      expect(
        footer.compareDocumentPosition(mobileNav) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
    });

    it("should maintain the complete layout order", () => {
      const { container } = renderMainLayout();

      const elements = [
        screen.getByTestId("navbar"),
        screen.getByTestId("outlet-content"),
        screen.getByTestId("footer"),
        screen.getByTestId("mobile-bottom-nav"),
      ];

      for (let index = 0; index < elements.length - 1; index += 1) {
        expect(
          elements[index].compareDocumentPosition(
            elements[index + 1]
          ) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
      }
    });
  });

  describe("Outlet routing", () => {
    it("should render the child route inside the layout", () => {
      renderMainLayout("/products");

      expect(screen.getByTestId("outlet-content")).toBeInTheDocument();
    });

    it("should keep shared layout components visible on child routes", () => {
      renderMainLayout("/products");

      expect(screen.getByTestId("navbar")).toBeInTheDocument();
      expect(screen.getByTestId("footer")).toBeInTheDocument();
      expect(
        screen.getByTestId("mobile-bottom-nav")
      ).toBeInTheDocument();
    });

    it("should render the child route together with all shared components", () => {
      renderMainLayout("/cart");

      expect(screen.getByTestId("navbar")).toBeInTheDocument();
      expect(screen.getByTestId("outlet-content")).toBeInTheDocument();
      expect(screen.getByTestId("footer")).toBeInTheDocument();
      expect(
        screen.getByTestId("mobile-bottom-nav")
      ).toBeInTheDocument();
    });
  });

  describe("component instances", () => {
    it("should render Navbar exactly once", () => {
      renderMainLayout();

      expect(screen.getAllByTestId("navbar")).toHaveLength(1);
      expect(Navbar).toHaveBeenCalledTimes(1);
    });

    it("should render Footer exactly once", () => {
      renderMainLayout();

      expect(screen.getAllByTestId("footer")).toHaveLength(1);
      expect(Footer).toHaveBeenCalledTimes(1);
    });

    it("should render MobileBottomNav exactly once", () => {
      renderMainLayout();

      expect(
        screen.getAllByTestId("mobile-bottom-nav")
      ).toHaveLength(1);

      expect(MobileBottomNav).toHaveBeenCalledTimes(1);
    });
  });
});
