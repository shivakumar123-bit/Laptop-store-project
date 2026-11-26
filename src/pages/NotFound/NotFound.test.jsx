
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import NotFound from "./NotFound";

function renderNotFound(initialEntry = "/unknown-page") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("NotFound Component", () => {
  beforeEach(() => {
    // Prepare a clean test environment.
  });

  afterEach(() => {
    cleanup();
  });

  describe("Rendering", () => {
    it("should render the 404 page", () => {
      renderNotFound();

      expect(screen.getByText("ERROR 404")).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: "Oops! Page Not Found" })
      ).toBeInTheDocument();
    });

    it("should render the error description", () => {
      renderNotFound();

      expect(
        screen.getByText(
          /We couldn't find the page you're looking for/i
        )
      ).toBeInTheDocument();

      expect(
        screen.getByText(/It may have been moved, deleted/i)
      ).toBeInTheDocument();
    });

    it("should render the laptop illustration", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-illustration")
      ).toBeInTheDocument();

      expect(
        container.querySelector(".not-found-illustration .bi-laptop")
      ).toBeInTheDocument();
    });

    it("should render the question mark", () => {
      renderNotFound();

      expect(screen.getByText("?")).toBeInTheDocument();
    });

    it("should hide the illustration from screen readers", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-illustration")
      ).toHaveAttribute("aria-hidden", "true");
    });

    it("should render the main page container", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector("main.not-found-page")
      ).toBeInTheDocument();
    });

    it("should render the content container", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-content")
      ).toBeInTheDocument();
    });
  });

  describe("Requested Address", () => {
    it("should display the requested pathname", () => {
      renderNotFound("/invalid-page");

      expect(screen.getByText("/invalid-page")).toBeInTheDocument();
    });

    it("should display a nested requested pathname", () => {
      renderNotFound("/products/invalid-product");

      expect(
        screen.getByText("/products/invalid-product")
      ).toBeInTheDocument();
    });

    it("should display a deeply nested requested pathname", () => {
      renderNotFound("/category/gaming/invalid-product/details");

      expect(
        screen.getByText(
          "/category/gaming/invalid-product/details"
        )
      ).toBeInTheDocument();
    });

    it("should display the root pathname when requested", () => {
      renderNotFound("/");

      expect(screen.getByText("/", { selector: "strong" })).toBeInTheDocument();
    });

    it("should display the requested address label", () => {
      renderNotFound();

      expect(
        screen.getByText(/Requested address:/i)
      ).toBeInTheDocument();
    });

    it("should display the requested address inside a strong element", () => {
      const { container } = renderNotFound("/missing-page");

      const address = container.querySelector(
        ".not-found-address strong"
      );

      expect(address).toBeInTheDocument();
      expect(address).toHaveTextContent("/missing-page");
    });

    it("should display the pathname without the query string", () => {
      renderNotFound("/missing-page?search=laptop");

      expect(screen.getByText("/missing-page")).toBeInTheDocument();
      expect(
        screen.queryByText("/missing-page?search=laptop")
      ).not.toBeInTheDocument();
    });

    it("should display the pathname without the hash", () => {
      renderNotFound("/missing-page#section");

      expect(screen.getByText("/missing-page")).toBeInTheDocument();
      expect(
        screen.queryByText("/missing-page#section")
      ).not.toBeInTheDocument();
    });
  });

  describe("Navigation Links", () => {
    it("should render the Back to Home link", () => {
      renderNotFound();

      expect(
        screen.getByRole("link", { name: /Back to Home/i })
      ).toBeInTheDocument();
    });

    it("should navigate to the home route", () => {
      renderNotFound();

      expect(
        screen.getByRole("link", { name: /Back to Home/i })
      ).toHaveAttribute("href", "/");
    });

    it("should render the Explore Laptops link", () => {
      renderNotFound();

      expect(
        screen.getByRole("link", { name: /Explore Laptops/i })
      ).toBeInTheDocument();
    });

    it("should navigate to the products route", () => {
      renderNotFound();

      expect(
        screen.getByRole("link", { name: /Explore Laptops/i })
      ).toHaveAttribute("href", "/products");
    });

    it("should render the Contact support link", () => {
      renderNotFound();

      expect(
        screen.getByRole("link", {
          name: /Contact our support team/i,
        })
      ).toBeInTheDocument();
    });

    it("should navigate to the contact route", () => {
      renderNotFound();

      expect(
        screen.getByRole("link", {
          name: /Contact our support team/i,
        })
      ).toHaveAttribute("href", "/contact");
    });

    it("should render exactly three navigation links", () => {
      renderNotFound();

      expect(screen.getAllByRole("link")).toHaveLength(3);
    });

    it("should render the home icon", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-home-button .bi-house-door")
      ).toBeInTheDocument();
    });

    it("should render the products arrow icon", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(
          ".not-found-products-button .bi-arrow-right"
        )
      ).toBeInTheDocument();
    });
  });

  describe("Help Section", () => {
    it("should render the help message", () => {
      renderNotFound();

      expect(screen.getByText(/Need help\?/i)).toBeInTheDocument();
    });

    it("should render the support team message", () => {
      renderNotFound();

      expect(
        screen.getByText(/Contact our support team/i)
      ).toBeInTheDocument();
    });

    it("should render the help section container", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-help")
      ).toBeInTheDocument();
    });
  });

  describe("CSS Classes and Structure", () => {
    it("should apply the correct page class", () => {
      const { container } = renderNotFound();

      expect(container.firstChild).toHaveClass("not-found-page");
    });

    it("should apply the correct content class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-content")
      ).toHaveClass("not-found-content");
    });

    it("should apply the correct illustration class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-illustration")
      ).toHaveClass("not-found-illustration");
    });

    it("should apply the correct eyebrow class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-eyebrow")
      ).toHaveTextContent("ERROR 404");
    });

    it("should apply the correct description class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-description")
      ).toBeInTheDocument();
    });

    it("should apply the correct requested address class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-address")
      ).toBeInTheDocument();
    });

    it("should apply the correct actions container class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-actions")
      ).toBeInTheDocument();
    });

    it("should apply the correct home button class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-home-button")
      ).toBeInTheDocument();
    });

    it("should apply the correct products button class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-products-button")
      ).toBeInTheDocument();
    });

    it("should apply the correct help class", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-help")
      ).toBeInTheDocument();
    });
  });

  describe("Semantic HTML and Accessibility", () => {
    it("should use a main landmark", () => {
      renderNotFound();

      expect(screen.getByRole("main")).toBeInTheDocument();
    });

    it("should use one primary heading", () => {
      const { container } = renderNotFound();

      expect(container.querySelectorAll("h1")).toHaveLength(1);
    });

    it("should use paragraphs for descriptive content", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-description").tagName
      ).toBe("P");
    });

    it("should use a strong element for the requested pathname", () => {
      const { container } = renderNotFound();

      expect(
        container.querySelector(".not-found-address strong")
      ).toBeInTheDocument();
    });

    it("should use accessible link elements for navigation", () => {
      renderNotFound();

      screen.getAllByRole("link").forEach((link) => {
        expect(link).toHaveAttribute("href");
      });
    });

    it("should provide meaningful text for all navigation links", () => {
      renderNotFound();

      screen.getAllByRole("link").forEach((link) => {
        expect(link.textContent.trim().length).toBeGreaterThan(0);
      });
    });
  });

  describe("Different Invalid Routes", () => {
    it.each([
      "/unknown",
      "/invalid-route",
      "/abc123",
      "/products/not-found",
      "/admin/unknown-page",
      "/user/profile/missing",
      "/this-page-does-not-exist",
    ])("should render correctly for route %s", (pathname) => {
      renderNotFound(pathname);

      expect(
        screen.getByRole("heading", { name: "Oops! Page Not Found" })
      ).toBeInTheDocument();

      expect(screen.getByText(pathname)).toBeInTheDocument();
    });
  });
});
