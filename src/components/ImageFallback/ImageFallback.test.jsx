
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import ImageFallback from "./ImageFallback";

import laptopPlaceholder from "../../assets/laptop-placeholder.svg";
import profilePlaceholder from "../../assets/profile-placeholder.svg";

describe("ImageFallback Component", () => {
  // Test 1: Render component successfully
  it("should render the ImageFallback component successfully", () => {
    render(
      <ImageFallback>
        <p>Image Content</p>
      </ImageFallback>
    );

    expect(screen.getByText("Image Content")).toBeInTheDocument();
  });

  // Test 2: Render children correctly
  it("should render its children correctly", () => {
    render(
      <ImageFallback>
        <img src="/test-image.jpg" alt="Laptop" />
      </ImageFallback>
    );

    expect(screen.getByAltText("Laptop")).toBeInTheDocument();
  });

  // Test 3: Apply wrapper CSS class
  it("should apply the image fallback wrapper class", () => {
    const { container } = render(
      <ImageFallback>
        <p>Content</p>
      </ImageFallback>
    );

    expect(
      container.querySelector(".lh-image-fallback-wrapper")
    ).toBeInTheDocument();
  });

  // Test 4: Apply display contents styling
  it("should apply display contents styling to the wrapper", () => {
    const { container } = render(
      <ImageFallback>
        <p>Content</p>
      </ImageFallback>
    );

    expect(
      container.querySelector(".lh-image-fallback-wrapper")
    ).toHaveStyle({ display: "contents" });
  });

  // Test 5: Render laptop image without error
  it("should render a laptop image without changing its source", () => {
    render(
      <ImageFallback>
        <img src="/laptop.jpg" alt="Laptop" />
      </ImageFallback>
    );

    expect(screen.getByAltText("Laptop")).toHaveAttribute(
      "src",
      "/laptop.jpg"
    );
  });

  // Test 6: Use laptop fallback for normal image errors
  it("should use the laptop placeholder when a normal image fails", () => {
    render(
      <ImageFallback>
        <img src="/broken-image.jpg" alt="Laptop" />
      </ImageFallback>
    );

    const image = screen.getByAltText("Laptop");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", laptopPlaceholder);
    expect(image).toHaveAttribute("data-lh-fallback-applied", "true");
  });

  // Test 7: Use profile fallback when alt contains profile
  it("should use the profile placeholder when alt contains profile", () => {
    render(
      <ImageFallback>
        <img src="/broken-image.jpg" alt="User Profile" />
      </ImageFallback>
    );

    const image = screen.getByAltText("User Profile");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", profilePlaceholder);
  });

  // Test 8: Use profile fallback when alt contains avatar
  it("should use the profile placeholder when alt contains avatar", () => {
    render(
      <ImageFallback>
        <img src="/broken-image.jpg" alt="User Avatar" />
      </ImageFallback>
    );

    const image = screen.getByAltText("User Avatar");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", profilePlaceholder);
  });

  // Test 9: Use profile fallback when className contains avatar
  it("should use the profile placeholder when className contains avatar", () => {
    render(
      <ImageFallback>
        <img
          src="/broken-image.jpg"
          alt="User"
          className="user-avatar"
        />
      </ImageFallback>
    );

    const image = screen.getByAltText("User");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", profilePlaceholder);
  });

  // Test 10: Use profile fallback when source contains avatar
  it("should use the profile placeholder when image source contains avatar", () => {
    render(
      <ImageFallback>
        <img
          src="/images/avatar-broken.jpg"
          alt="User"
        />
      </ImageFallback>
    );

    const image = screen.getByAltText("User");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", profilePlaceholder);
  });

  // Test 11: Detect profile text regardless of case
  it("should detect profile keywords regardless of letter case", () => {
    render(
      <ImageFallback>
        <img src="/broken.jpg" alt="USER PROFILE" />
      </ImageFallback>
    );

    const image = screen.getByAltText("USER PROFILE");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", profilePlaceholder);
  });

  // Test 12: Detect avatar class regardless of case
  it("should detect avatar class regardless of letter case", () => {
    render(
      <ImageFallback>
        <img
          src="/broken.jpg"
          alt="User"
          className="USER-AVATAR"
        />
      </ImageFallback>
    );

    const image = screen.getByAltText("User");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", profilePlaceholder);
  });

  // Test 13: Use laptop fallback when profile keywords are absent
  it("should use the laptop placeholder when profile keywords are absent", () => {
    render(
      <ImageFallback>
        <img
          src="/broken.jpg"
          alt="Product Image"
          className="product-image"
        />
      </ImageFallback>
    );

    const image = screen.getByAltText("Product Image");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", laptopPlaceholder);
  });

  // Test 14: Prevent repeated fallback application
  it("should not apply the fallback again when already applied", () => {
    render(
      <ImageFallback>
        <img src="/broken.jpg" alt="Laptop" />
      </ImageFallback>
    );

    const image = screen.getByAltText("Laptop");

    fireEvent.error(image);

    const firstFallback = image.src;

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", firstFallback);
    expect(image).toHaveAttribute("data-lh-fallback-applied", "true");
  });

  // Test 15: Stop error event propagation
  it("should stop error event propagation after applying fallback", () => {
    const parentErrorHandler = vi.fn();

    render(
      <div onError={parentErrorHandler}>
        <ImageFallback>
          <img src="/broken.jpg" alt="Laptop" />
        </ImageFallback>
      </div>
    );

    const image = screen.getByAltText("Laptop");

    fireEvent.error(image);

    expect(parentErrorHandler).not.toHaveBeenCalled();
  });

  // Test 16: Do not modify non-image children
  it("should not modify non-image children", () => {
    render(
      <ImageFallback>
        <p>Normal Text Content</p>
      </ImageFallback>
    );

    expect(screen.getByText("Normal Text Content")).toBeInTheDocument();
  });

  // Test 17: Render multiple images
  it("should handle multiple images independently", () => {
    render(
      <ImageFallback>
        <img src="/broken-laptop.jpg" alt="Laptop" />
        <img src="/broken-profile.jpg" alt="User Profile" />
      </ImageFallback>
    );

    const laptopImage = screen.getByAltText("Laptop");
    const profileImage = screen.getByAltText("User Profile");

    fireEvent.error(laptopImage);
    fireEvent.error(profileImage);

    expect(laptopImage).toHaveAttribute("src", laptopPlaceholder);
    expect(profileImage).toHaveAttribute("src", profilePlaceholder);
  });

  // Test 18: Handle empty alt text
  it("should use the laptop placeholder when alt text is empty", () => {
    render(
      <ImageFallback>
        <img src="/broken.jpg" alt="" />
      </ImageFallback>
    );

    const image = document.querySelector(
      '.lh-image-fallback-wrapper img'
    );

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", laptopPlaceholder);
  });

  // Test 19: Handle missing alt text
  it("should use the laptop placeholder when alt text is missing", () => {
    render(
      <ImageFallback>
        <img src="/broken.jpg" />
      </ImageFallback>
    );

    const image = document.querySelector(
      '.lh-image-fallback-wrapper img'
    );

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", laptopPlaceholder);
  });

  // Test 20: Preserve original image alt text
  it("should preserve the original alt text after applying fallback", () => {
    render(
      <ImageFallback>
        <img src="/broken.jpg" alt="Gaming Laptop" />
      </ImageFallback>
    );

    const image = screen.getByAltText("Gaming Laptop");

    fireEvent.error(image);

    expect(image).toHaveAttribute("alt", "Gaming Laptop");
  });

  // Test 21: Preserve image className
  it("should preserve the original image className after fallback", () => {
    render(
      <ImageFallback>
        <img
          src="/broken.jpg"
          alt="Laptop"
          className="product-image"
        />
      </ImageFallback>
    );

    const image = screen.getByAltText("Laptop");

    fireEvent.error(image);

    expect(image).toHaveClass("product-image");
  });

  // Test 22: Handle nested image elements
  it("should handle images inside nested child elements", () => {
    render(
      <ImageFallback>
        <div>
          <div>
            <img src="/broken.jpg" alt="Nested Laptop" />
          </div>
        </div>
      </ImageFallback>
    );

    const image = screen.getByAltText("Nested Laptop");

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", laptopPlaceholder);
  });
});
