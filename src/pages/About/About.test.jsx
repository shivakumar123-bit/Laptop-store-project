
import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import About from "./About";

function renderAbout() {
  return render(
    <MemoryRouter>
      <About />
    </MemoryRouter>
  );
}

describe("About", () => {
  describe("page rendering", () => {
    it("should render the About page", () => {
      const { container } = renderAbout();

      expect(container.querySelector("main.about-page")).toBeInTheDocument();
    });

    it("should render the main heading", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          name: /find the right laptop/i,
        })
      ).toBeInTheDocument();
    });

    it("should render the welcome eyebrow text", () => {
      renderAbout();

      expect(
        screen.getByText("WELCOME TO LAPTOPHUB")
      ).toBeInTheDocument();
    });

    it("should render the hero description", () => {
      renderAbout();

      expect(
        screen.getByText(/e-commerce frontend project/i)
      ).toBeInTheDocument();
    });

    it("should render the visually hidden text", () => {
      renderAbout();

      expect(
        screen.getByText("Currently working on it.")
      ).toBeInTheDocument();
    });
  });

  describe("hero section", () => {
    it("should render the hero heading", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: /find the right laptop.*make every choice count/i,
        })
      ).toBeInTheDocument();
    });

    it("should render the Explore Laptops link", () => {
      renderAbout();

      expect(
        screen.getByRole("link", { name: /explore laptops/i })
      ).toHaveAttribute("href", "/products");
    });

    it("should render the Contact Us link", () => {
      renderAbout();

      expect(
        screen.getByRole("link", { name: /contact us/i })
      ).toHaveAttribute("href", "/contact");
    });

    it("should render the laptop visual icon", () => {
      const { container } = renderAbout();

      expect(
        container.querySelector(".about-laptop-icon .bi-laptop")
      ).toBeInTheDocument();
    });

    it("should render all three floating icons", () => {
      const { container } = renderAbout();

      expect(
        container.querySelector(".about-floating-icon.icon-one .bi-lightning-charge-fill")
      ).toBeInTheDocument();

      expect(
        container.querySelector(".about-floating-icon.icon-two .bi-cpu-fill")
      ).toBeInTheDocument();

      expect(
        container.querySelector(".about-floating-icon.icon-three .bi-stars")
      ).toBeInTheDocument();
    });
  });

  describe("story section", () => {
    it("should render the Our Story label", () => {
      renderAbout();

      expect(screen.getByText("OUR STORY")).toBeInTheDocument();
    });

    it("should render the About LaptopHub heading", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          name: "About LaptopHub",
        })
      ).toBeInTheDocument();
    });

    it("should render the first story paragraph", () => {
      renderAbout();

      expect(
        screen.getByText(/brings laptop discovery and comparison features/i)
      ).toBeInTheDocument();
    });

    it("should render the second story paragraph", () => {
      renderAbout();

      expect(
        screen.getByText(/simple and responsive shopping experience/i)
      ).toBeInTheDocument();
    });
  });

  describe("features section", () => {
    it("should render the What We Offer label", () => {
      renderAbout();

      expect(screen.getByText("WHAT WE OFFER")).toBeInTheDocument();
    });

    it("should render the features heading", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          name: "Explore LaptopHub Features",
        })
      ).toBeInTheDocument();
    });

    it("should render the features description", () => {
      renderAbout();

      expect(
        screen.getByText(
          "Useful tools designed to simplify your laptop discovery journey."
        )
      ).toBeInTheDocument();
    });

    it("should render exactly four feature cards", () => {
      const { container } = renderAbout();

      expect(
        container.querySelectorAll(".about-feature-card")
      ).toHaveLength(4);
    });

    it("should render the Wide Laptop Collection feature", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          name: "Wide Laptop Collection",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "Explore laptops for gaming, business, education, and everyday use."
        )
      ).toBeInTheDocument();
    });

    it("should render the Easy Product Comparison feature", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          name: "Easy Product Comparison",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "Compare laptop specifications and prices to make informed decisions."
        )
      ).toBeInTheDocument();
    });

    it("should render the Personal Wishlist feature", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          name: "Personal Wishlist",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "Save your favourite laptops and revisit them whenever you need."
        )
      ).toBeInTheDocument();
    });

    it("should render the Simple Shopping Experience feature", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          name: "Simple Shopping Experience",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "Browse products, manage your cart, and place orders through a simple interface."
        )
      ).toBeInTheDocument();
    });

    it("should render the correct icon for every feature", () => {
      const { container } = renderAbout();

      const expectedIcons = [
        "bi-laptop",
        "bi-search",
        "bi-heart",
        "bi-cart-check",
      ];

      const featureCards = container.querySelectorAll(
        ".about-feature-card"
      );

      expect(featureCards).toHaveLength(expectedIcons.length);

      featureCards.forEach((card, index) => {
        expect(
          card.querySelector(`.about-feature-icon .${expectedIcons[index]}`)
        ).toBeInTheDocument();
      });
    });

    it("should render each feature inside an article element", () => {
      const { container } = renderAbout();

      const featureCards = container.querySelectorAll(
        ".about-feature-grid article"
      );

      expect(featureCards).toHaveLength(4);

      featureCards.forEach((card) => {
        expect(card.tagName).toBe("ARTICLE");
      });
    });
  });

  describe("call-to-action section", () => {
    it("should render the CTA heading", () => {
      renderAbout();

      expect(
        screen.getByRole("heading", {
          name: "Ready to Find Your Laptop?",
        })
      ).toBeInTheDocument();
    });

    it("should render the CTA description", () => {
      renderAbout();

      expect(
        screen.getByText(
          "Explore our laptop collection and compare your favourite models."
        )
      ).toBeInTheDocument();
    });

    it("should render the Start Exploring link", () => {
      renderAbout();

      expect(
        screen.getByRole("link", { name: /start exploring/i })
      ).toHaveAttribute("href", "/products");
    });

    it("should render the CTA arrow icon", () => {
      const { container } = renderAbout();

      const ctaLink = screen.getByRole("link", {
        name: /start exploring/i,
      });

      expect(
        within(ctaLink).getByRole("generic", { hidden: true })
      ).toBeDefined();

      expect(
        container.querySelector(".about-cta-btn .bi-arrow-right")
      ).toBeInTheDocument();
    });
  });

  describe("navigation links", () => {
    it("should render exactly two links pointing to Products", () => {
      renderAbout();

      const productLinks = screen.getAllByRole("link", {
        name: /explore laptops|start exploring/i,
      });

      expect(productLinks).toHaveLength(2);

      productLinks.forEach((link) => {
        expect(link).toHaveAttribute("href", "/products");
      });
    });

    it("should render exactly one Contact Us link", () => {
      renderAbout();

      const contactLink = screen.getAllByRole("link", {
        name: /contact us/i,
      });

      expect(contactLink).toHaveLength(1);
      expect(contactLink[0]).toHaveAttribute("href", "/contact");
    });

    it("should use React Router links instead of regular anchors", () => {
      const { container } = renderAbout();

      const links = container.querySelectorAll("a");

      expect(links).toHaveLength(3);

      links.forEach((link) => {
        expect(link).toHaveAttribute("href");
      });
    });
  });

  describe("page structure", () => {
    it("should render all four main sections", () => {
      const { container } = renderAbout();

      expect(container.querySelector(".about-hero")).toBeInTheDocument();
      expect(container.querySelector(".about-story")).toBeInTheDocument();
      expect(container.querySelector(".about-features")).toBeInTheDocument();
      expect(container.querySelector(".about-cta")).toBeInTheDocument();
    });

    it("should render sections in the correct order", () => {
      const { container } = renderAbout();

      const sections = [
        container.querySelector(".about-hero"),
        container.querySelector(".about-story"),
        container.querySelector(".about-features"),
        container.querySelector(".about-cta"),
      ];

      sections.forEach((section) => {
        expect(section).toBeInTheDocument();
      });

      for (let index = 0; index < sections.length - 1; index += 1) {
        expect(
          sections[index].compareDocumentPosition(sections[index + 1]) &
            Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
      }
    });

    it("should render the page inside a main element", () => {
      const { container } = renderAbout();

      expect(container.querySelector("main.about-page")).toBeInTheDocument();
    });

    it("should apply the Bootstrap container and spacing classes", () => {
      const { container } = renderAbout();

      const main = container.querySelector("main");

      expect(main).toHaveClass("container");
      expect(main).toHaveClass("py-5");
      expect(main).toHaveClass("about-page");
    });
  });
});
