
import React from "react";

import laptopPlaceholder from "../../assets/laptop-placeholder.svg";
import profilePlaceholder from "../../assets/profile-placeholder.svg";

function ImageFallback({ children }) {
  const handleImageError = (event) => {
    const image = event.target;

    if (!image || image.tagName !== "IMG") {
      return;
    }

    // Prevent an endless fallback loop.
    if (image.dataset.lhFallbackApplied === "true") {
      return;
    }

    const altText = (image.alt || "").toLowerCase();
    const className =
      typeof image.className === "string"
        ? image.className.toLowerCase()
        : "";

    const imageSource = (
      image.getAttribute("src") || ""
    ).toLowerCase();

    const isProfileImage =
      altText.includes("profile") ||
      altText.includes("avatar") ||
      className.includes("avatar") ||
      imageSource.includes("avatar");

    const fallback = isProfileImage
      ? profilePlaceholder
      : laptopPlaceholder;

    image.dataset.lhFallbackApplied = "true";
    image.src = fallback;

    // Prevent an older page-level onError handler from
    // replacing the local fallback with an external URL.
    event.stopPropagation();
  };

  return (
    <div
      className="lh-image-fallback-wrapper"
      onErrorCapture={handleImageError}
      style={{ display: "contents" }}
    >
      {children}
    </div>
  );
}

export default ImageFallback;
