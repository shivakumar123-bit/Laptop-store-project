
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./MainLayout";

// Mock Navbar
vi.mock("../components/Navbar/Navbar", () => ({
  default: () => <nav data-testid="navbar">Navbar Component</nav>,
}));

// Mock Footer
vi.mock("../components/Footer/Footer", () => ({
  default: () => <footer data-testid="footer">Footer Component</footer>,
}));

describe("MainLayout Tests", () => {
  function renderLayout() {
    return render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route
              path="/"
              element={<div data-testid="page-content">Home Page Content</div>}
            />
          </Route>
        </Routes>
      </MemoryRouter>
    );
  }

  // 1
  it("should render MainLayout successfully", () => {
    const { container } = renderLayout();
    expect(container).toBeInTheDocument();
  });

  // 2
  it("should render Navbar component", () => {
    renderLayout();
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
  });

  // 3
  it("should render Footer component", () => {
    renderLayout();
    expect(screen.getByTestId("footer")).toBeInTheDocument();
  });

  // 4
  it("should render nested route content through Outlet", () => {
    renderLayout();
    expect(screen.getByTestId("page-content")).toBeInTheDocument();
  });

  // 5
  it("should display homepage content", () => {
    renderLayout();
    expect(screen.getByText("Home Page Content")).toBeInTheDocument();
  });

  // 6
  it("should display Navbar before page content", () => {
    renderLayout();

    const navbar = screen.getByTestId("navbar");
    const content = screen.getByTestId("page-content");

    expect(
      navbar.compareDocumentPosition(content) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  // 7
  it("should display Footer after page content", () => {
    renderLayout();

    const content = screen.getByTestId("page-content");
    const footer = screen.getByTestId("footer");

    expect(
      content.compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  // 8
  it("should render Navbar only once", () => {
    renderLayout();
    expect(screen.getAllByTestId("navbar")).toHaveLength(1);
  });

  // 9
  it("should render Footer only once", () => {
    renderLayout();
    expect(screen.getAllByTestId("footer")).toHaveLength(1);
  });

  // 10
  it("should render all three layout sections", () => {
    renderLayout();

    expect(screen.getByTestId("navbar")).toBeInTheDocument();
    expect(screen.getByTestId("page-content")).toBeInTheDocument();
    expect(screen.getByTestId("footer")).toBeInTheDocument();
  });
});
