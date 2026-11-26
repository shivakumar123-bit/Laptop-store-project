
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import AdminCoupons from "./AdminCoupons";

const STORAGE_KEY = "laptophub_coupons";

const sampleCoupons = [
  {
    id: "CPN-001",
    code: "LAPTOP10",
    discountType: "percentage",
    discountValue: 10,
    minOrderValue: 1000,
    maxDiscount: 2000,
    startDate: "2026-01-01",
    expiryDate: "2026-12-31",
    usageLimit: 100,
    status: "Active",
    usedCount: 12,
    totalDiscountGiven: 4500,
    createdAt: "2026-01-01T10:00:00.000Z",
  },
  {
    id: "CPN-002",
    code: "SAVE500",
    discountType: "fixed",
    discountValue: 500,
    minOrderValue: 5000,
    maxDiscount: null,
    startDate: "",
    expiryDate: "",
    usageLimit: null,
    status: "Inactive",
    usedCount: 5,
    totalDiscountGiven: 2500,
    createdAt: "2026-02-01T10:00:00.000Z",
  },
];

const renderPage = (coupons = []) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(coupons));
  return render(<AdminCoupons />);
};

const getForm = () => document.getElementById("acp-form");

const changeField = (name, value) => {
  fireEvent.change(document.querySelector(`[name="${name}"]`), {
    target: { name, value },
  });
};

const fillValidCoupon = (overrides = {}) => {
  const values = {
    code: "WELCOME10",
    discountType: "percentage",
    discountValue: "10",
    minOrderValue: "1000",
    maxDiscount: "500",
    usageLimit: "50",
    startDate: "2026-01-01",
    expiryDate: "2026-12-31",
    status: "Active",
    ...overrides,
  };

  Object.entries(values).forEach(([name, value]) => {
    changeField(name, value);
  });
};

const submitForm = () => {
  fireEvent.submit(getForm());
};

const readStoredCoupons = () =>
  JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

describe("AdminCoupons", () => {
  beforeEach(() => {
    localStorage.clear();

    vi.spyOn(window, "confirm").mockReturnValue(true);

    if (!HTMLElement.prototype.scrollIntoView) {
      HTMLElement.prototype.scrollIntoView = vi.fn();
    } else {
      vi.spyOn(HTMLElement.prototype, "scrollIntoView").mockImplementation(
        () => {}
      );
    }
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  // Initial rendering

  describe("initial rendering", () => {
    it("renders the Coupons & Discounts heading", () => {
      renderPage();

      expect(
        screen.getByRole("heading", { name: /Coupons & Discounts/i })
      ).toBeInTheDocument();
    });

    it("renders the page description", () => {
      renderPage();

      expect(
        screen.getByText(
          /Create and manage promotional codes for your store/i
        )
      ).toBeInTheDocument();
    });

    it("renders the Create Coupon button", () => {
      renderPage();

      expect(
        screen.getByRole("button", { name: /\+ Create Coupon/i })
      ).toBeInTheDocument();
    });

    it("renders the coupon form", () => {
      renderPage();

      expect(getForm()).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: /Create New Coupon/i })
      ).toBeInTheDocument();
    });

    it("renders all expected form fields", () => {
      renderPage();

      expect(screen.getByLabelText(/Coupon code/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Discount type/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Discount value/i)).toBeInTheDocument();
      expect(
        screen.getByLabelText(/Minimum order value/i)
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText(/Maximum discount/i)
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/Usage limit/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Start date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Expiry date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^Status$/i)).toBeInTheDocument();
    });

    it("renders the coupon catalogue", () => {
      renderPage();

      expect(
        screen.getByRole("heading", { name: /Coupon catalogue/i })
      ).toBeInTheDocument();
    });

    it("renders the table column headings", () => {
      renderPage();

      [
        "Code",
        "Discount",
        "Minimum order",
        "Maximum discount",
        "Validity",
        "Usage",
        "Status",
        "Actions",
      ].forEach((heading) => {
        expect(
          screen.getByRole("columnheader", { name: heading })
        ).toBeInTheDocument();
      });
    });

    it("shows the empty state when there are no coupons", () => {
      renderPage();

      expect(
        screen.getByText(/No coupons found. Create your first coupon above./i)
      ).toBeInTheDocument();
    });

    it("shows the explanatory note about checkout integration", () => {
      renderPage();

      expect(
        screen.getByText(/not yet validated or applied during checkout/i)
      ).toBeInTheDocument();
    });

    it("uses default form values", () => {
      renderPage();

      expect(screen.getByLabelText(/Discount type/i)).toHaveValue(
        "percentage"
      );
      expect(screen.getByLabelText(/^Status$/i)).toHaveValue("Active");
      expect(screen.getByLabelText(/Minimum order value/i)).toHaveValue(null);
    });
  });

  // Existing coupons and statistics

  describe("coupon catalogue and statistics", () => {
    it("loads saved coupons from localStorage", () => {
      renderPage(sampleCoupons);

      expect(screen.getByText("LAPTOP10")).toBeInTheDocument();
      expect(screen.getByText("SAVE500")).toBeInTheDocument();
    });

    it("displays the total coupon count", () => {
      renderPage(sampleCoupons);

      const stat = screen.getByText("Total coupons").parentElement;

      expect(within(stat).getByText("2")).toBeInTheDocument();
    });

    it("displays the active coupon count", () => {
      renderPage(sampleCoupons);

      const stat = screen.getByText("Active coupons").parentElement;

      expect(within(stat).getByText("1")).toBeInTheDocument();
    });

    it("displays the total recorded usage count", () => {
      renderPage(sampleCoupons);

      const stat = screen.getByText("Recorded uses").parentElement;

      expect(within(stat).getByText("17")).toBeInTheDocument();
    });

    it("displays the total recorded discount value", () => {
      renderPage(sampleCoupons);

      const stat = screen.getByText("Discount value recorded").parentElement;

      expect(within(stat).getByText(/₹7,000/)).toBeInTheDocument();
    });

    it("displays percentage discounts correctly", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      expect(within(row).getByText("10%")).toBeInTheDocument();
    });

    it("displays fixed discounts as INR currency", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("SAVE500").closest("tr");

      expect(within(row).getByText(/₹500/)).toBeInTheDocument();
    });

    it("displays a No cap label when maximum discount is not set", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("SAVE500").closest("tr");

      expect(within(row).getByText("No cap")).toBeInTheDocument();
    });

    it("displays unlimited usage when usage limit is not set", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("SAVE500").closest("tr");

      expect(within(row).getByText("5 / ∞")).toBeInTheDocument();
    });

    it("displays usage against the configured usage limit", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      expect(within(row).getByText("12 / 100")).toBeInTheDocument();
    });

    it("sorts coupons alphabetically by code", () => {
      renderPage([
        { ...sampleCoupons[0], id: "3", code: "ZEBRA" },
        { ...sampleCoupons[1], id: "4", code: "APPLE" },
        { ...sampleCoupons[0], id: "5", code: "MANGO" },
      ]);

      const rows = screen
        .getAllByRole("row")
        .slice(1)
        .map((row) => row.querySelector(".acp-code")?.textContent);

      expect(rows).toEqual(["APPLE", "MANGO", "ZEBRA"]);
    });

    it("shows an empty state when localStorage contains invalid JSON", () => {
      localStorage.setItem(STORAGE_KEY, "{invalid-json");

      render(<AdminCoupons />);

      expect(screen.getByText(/No coupons found/i)).toBeInTheDocument();
    });

    it("shows an empty state when localStorage contains a non-array value", () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: "TEST10" }));

      render(<AdminCoupons />);

      expect(screen.getByText(/No coupons found/i)).toBeInTheDocument();
    });
  });

  // Creating coupons

  describe("creating coupons", () => {
    it("creates a percentage coupon", () => {
      renderPage();

      fillValidCoupon();
      submitForm();

      const saved = readStoredCoupons();

      expect(saved).toHaveLength(1);
      expect(saved[0].code).toBe("WELCOME10");
      expect(saved[0].discountType).toBe("percentage");
      expect(saved[0].discountValue).toBe(10);
      expect(saved[0].status).toBe("Active");
    });

    it("shows a success notice after creating a coupon", () => {
      renderPage();

      fillValidCoupon();
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Coupon created successfully."
      );
    });

    it("normalizes coupon codes to uppercase", () => {
      renderPage();

      fillValidCoupon({ code: "welcome10" });
      submitForm();

      expect(readStoredCoupons()[0].code).toBe("WELCOME10");
    });

    it("removes spaces from coupon codes", () => {
      renderPage();

      fillValidCoupon({ code: "WELCOME 10" });
      submitForm();

      expect(readStoredCoupons()[0].code).toBe("WELCOME10");
    });

    it("creates a fixed amount coupon", () => {
      renderPage();

      fillValidCoupon({
        code: "FIXED500",
        discountType: "fixed",
        discountValue: "500",
      });
      submitForm();

      const saved = readStoredCoupons();

      expect(saved[0].discountType).toBe("fixed");
      expect(saved[0].discountValue).toBe(500);
    });

    it("converts numeric form values to numbers", () => {
      renderPage();

      fillValidCoupon({
        discountValue: "15",
        minOrderValue: "2000",
        maxDiscount: "800",
        usageLimit: "25",
      });
      submitForm();

      const saved = readStoredCoupons()[0];

      expect(saved.discountValue).toBe(15);
      expect(saved.minOrderValue).toBe(2000);
      expect(saved.maxDiscount).toBe(800);
      expect(saved.usageLimit).toBe(25);
    });

    it("stores optional maximum discount as null when left empty", () => {
      renderPage();

      fillValidCoupon({ maxDiscount: "" });
      submitForm();

      expect(readStoredCoupons()[0].maxDiscount).toBeNull();
    });

    it("stores optional usage limit as null when left empty", () => {
      renderPage();

      fillValidCoupon({ usageLimit: "" });
      submitForm();

      expect(readStoredCoupons()[0].usageLimit).toBeNull();
    });

    it("stores a creation timestamp", () => {
      renderPage();

      fillValidCoupon();
      submitForm();

      expect(readStoredCoupons()[0].createdAt).toBeTruthy();
      expect(Number.isNaN(Date.parse(readStoredCoupons()[0].createdAt))).toBe(
        false
      );
    });

    it("adds a newly created coupon to the catalogue", () => {
      renderPage();

      fillValidCoupon();
      submitForm();

      expect(screen.getByText("WELCOME10")).toBeInTheDocument();
    });

    it("resets the form after successful creation", () => {
      renderPage();

      fillValidCoupon();
      submitForm();

      expect(screen.getByLabelText(/Coupon code/i)).toHaveValue("");
      expect(screen.getByLabelText(/Discount value/i)).toHaveValue(null);
      expect(screen.getByLabelText(/Discount type/i)).toHaveValue(
        "percentage"
      );
    });

    it("prepends a new coupon to the stored list", () => {
      renderPage(sampleCoupons);

      fillValidCoupon();
      submitForm();

      const saved = readStoredCoupons();

      expect(saved[0].code).toBe("WELCOME10");
      expect(saved[1].code).toBe("LAPTOP10");
    });
  });

  // Coupon validation

  describe("coupon validation", () => {
    it("rejects coupon codes shorter than three characters", () => {
      renderPage();

      fillValidCoupon({ code: "AB" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Coupon code must be 3–24 characters/i
      );
      expect(readStoredCoupons()).toHaveLength(0);
    });

    it("rejects coupon codes longer than 24 characters", () => {
      renderPage();

      fillValidCoupon({ code: "A".repeat(25) });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Coupon code must be 3–24 characters/i
      );
    });

    it("rejects special characters in coupon codes", () => {
      renderPage();

      fillValidCoupon({ code: "SAVE@10" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Coupon code must be 3–24 characters/i
      );
    });

    it("allows underscores and hyphens in coupon codes", () => {
      renderPage();

      fillValidCoupon({ code: "SAVE_10-TEST" });
      submitForm();

      expect(readStoredCoupons()[0].code).toBe("SAVE_10-TEST");
    });

    it("rejects a zero discount value", () => {
      renderPage();

      fillValidCoupon({ discountValue: "0" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Enter a valid discount value/i
      );
    });

    it("rejects a negative discount value", () => {
      renderPage();

      fillValidCoupon({ discountValue: "-5" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Enter a valid discount value/i
      );
    });

    it("rejects a percentage discount greater than 100", () => {
      renderPage();

      fillValidCoupon({ discountValue: "101" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Percentage must be 1–100/i
      );
    });

    it("allows a percentage discount of exactly 100", () => {
      renderPage();

      fillValidCoupon({ discountValue: "100" });
      submitForm();

      expect(readStoredCoupons()[0].discountValue).toBe(100);
    });

    it("allows fixed discounts greater than 100", () => {
      renderPage();

      fillValidCoupon({
        discountType: "fixed",
        discountValue: "1500",
      });
      submitForm();

      expect(readStoredCoupons()[0].discountValue).toBe(1500);
    });

    it("rejects a negative minimum order value", () => {
      renderPage();

      fillValidCoupon({ minOrderValue: "-1" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Check the minimum order/i
      );
    });

    it("rejects a negative maximum discount", () => {
      renderPage();

      fillValidCoupon({ maxDiscount: "-1" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Check the minimum order/i
      );
    });

    it("rejects a usage limit below one", () => {
      renderPage();

      fillValidCoupon({ usageLimit: "0" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Check the minimum order/i
      );
    });

    it("rejects a decimal usage limit", () => {
      renderPage();

      fillValidCoupon({ usageLimit: "2.5" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Check the minimum order/i
      );
    });

    it("rejects an expiry date earlier than the start date", () => {
      renderPage();

      fillValidCoupon({
        startDate: "2026-12-31",
        expiryDate: "2026-01-01",
      });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Expiry date cannot be earlier than the start date/i
      );
    });

    it("allows equal start and expiry dates", () => {
      renderPage();

      fillValidCoupon({
        startDate: "2026-06-15",
        expiryDate: "2026-06-15",
      });
      submitForm();

      expect(readStoredCoupons()).toHaveLength(1);
    });

    it("rejects duplicate coupon codes", () => {
      renderPage(sampleCoupons);

      fillValidCoupon({ code: "laptop10" });
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /This coupon code already exists/i
      );
      expect(readStoredCoupons()).toHaveLength(2);
    });

    it("dismisses the validation notice", () => {
      renderPage();

      fillValidCoupon({ code: "AB" });
      submitForm();

      fireEvent.click(screen.getByRole("button", { name: "×" }));

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  // Editing coupons

  describe("editing coupons", () => {
    it("loads the selected coupon into the form", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      expect(screen.getByLabelText(/Coupon code/i)).toHaveValue("LAPTOP10");
      expect(screen.getByLabelText(/Discount value/i)).toHaveValue(10);
      expect(
        screen.getByRole("heading", { name: /Edit Coupon/i })
      ).toBeInTheDocument();
    });

    it("shows the Cancel edit button while editing", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      expect(
        screen.getByRole("button", { name: /Cancel edit/i })
      ).toBeInTheDocument();
    });

    it("updates an existing coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      changeField("discountValue", "20");
      submitForm();

      const updated = readStoredCoupons().find(
        (coupon) => coupon.id === "CPN-001"
      );

      expect(updated.discountValue).toBe(20);
      expect(readStoredCoupons()).toHaveLength(2);
    });

    it("shows a success notice after updating a coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      changeField("discountValue", "20");
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Coupon updated successfully."
      );
    });

    it("preserves usedCount when editing a coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      changeField("discountValue", "25");
      submitForm();

      const updated = readStoredCoupons().find(
        (coupon) => coupon.id === "CPN-001"
      );

      expect(updated.usedCount).toBe(12);
    });

    it("preserves totalDiscountGiven when editing a coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      changeField("discountValue", "25");
      submitForm();

      const updated = readStoredCoupons().find(
        (coupon) => coupon.id === "CPN-001"
      );

      expect(updated.totalDiscountGiven).toBe(4500);
    });

    it("preserves createdAt when editing a coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      changeField("discountValue", "25");
      submitForm();

      const updated = readStoredCoupons().find(
        (coupon) => coupon.id === "CPN-001"
      );

      expect(updated.createdAt).toBe(sampleCoupons[0].createdAt);
    });

    it("allows editing without treating the coupon's own code as a duplicate", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      changeField("discountValue", "30");
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Coupon updated successfully."
      );
    });

    it("cancels editing and resets the form", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      fireEvent.click(
        screen.getByRole("button", { name: /Cancel edit/i })
      );

      expect(screen.getByLabelText(/Coupon code/i)).toHaveValue("");
      expect(
        screen.getByRole("heading", { name: /Create New Coupon/i })
      ).toBeInTheDocument();
    });

    it("clears the form using the Clear button", () => {
      renderPage();

      fillValidCoupon();

      fireEvent.click(screen.getByRole("button", { name: "Clear" }));

      expect(screen.getByLabelText(/Coupon code/i)).toHaveValue("");
      expect(screen.getByLabelText(/Discount value/i)).toHaveValue(null);
      expect(screen.getByLabelText(/^Status$/i)).toHaveValue("Active");
    });
  });

  // Activation and deactivation

  describe("coupon activation", () => {
    it("deactivates an active coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Deactivate" })
      );

      const updated = readStoredCoupons().find(
        (coupon) => coupon.id === "CPN-001"
      );

      expect(updated.status).toBe("Inactive");
    });

    it("shows a notice after deactivating a coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Deactivate" })
      );

      expect(screen.getByRole("status")).toHaveTextContent(
        "LAPTOP10 is now inactive."
      );
    });

    it("activates an inactive coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("SAVE500").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Activate" })
      );

      const updated = readStoredCoupons().find(
        (coupon) => coupon.id === "CPN-002"
      );

      expect(updated.status).toBe("Active");
    });

    it("shows a notice after activating a coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("SAVE500").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Activate" })
      );

      expect(screen.getByRole("status")).toHaveTextContent(
        "SAVE500 is now active."
      );
    });

    it("updates the active coupon statistic after toggling status", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("SAVE500").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Activate" })
      );

      const stat = screen.getByText("Active coupons").parentElement;

      expect(within(stat).getByText("2")).toBeInTheDocument();
    });
  });

  // Deleting coupons

  describe("coupon deletion", () => {
    it("asks for confirmation before deleting a coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Delete" })
      );

      expect(window.confirm).toHaveBeenCalledWith(
        "Delete coupon LAPTOP10?"
      );
    });

    it("deletes a coupon when confirmation is accepted", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Delete" })
      );

      expect(readStoredCoupons()).toHaveLength(1);
      expect(readStoredCoupons()[0].code).toBe("SAVE500");
    });

    it("shows a success notice after deleting a coupon", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Delete" })
      );

      expect(screen.getByRole("status")).toHaveTextContent(
        "LAPTOP10 deleted."
      );
    });

    it("does not delete a coupon when confirmation is cancelled", () => {
      window.confirm.mockReturnValue(false);

      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Delete" })
      );

      expect(readStoredCoupons()).toHaveLength(2);
      expect(screen.getByText("LAPTOP10")).toBeInTheDocument();
    });

    it("resets the form when the currently edited coupon is deleted", () => {
      renderPage(sampleCoupons);

      const row = screen.getByText("LAPTOP10").closest("tr");

      fireEvent.click(
        within(row).getByRole("button", { name: "Edit" })
      );

      fireEvent.click(
        within(row).getByRole("button", { name: "Delete" })
      );

      expect(screen.getByLabelText(/Coupon code/i)).toHaveValue("");
      expect(
        screen.getByRole("heading", { name: /Create New Coupon/i })
      ).toBeInTheDocument();
    });
  });

  // Search and status filtering

  describe("search and filtering", () => {
    it("searches coupons by code", () => {
      renderPage(sampleCoupons);

      fireEvent.change(screen.getByPlaceholderText(/Search coupon code/i), {
        target: { value: "LAPTOP" },
      });

      expect(screen.getByText("LAPTOP10")).toBeInTheDocument();
      expect(screen.queryByText("SAVE500")).not.toBeInTheDocument();
    });

    it("searches without case sensitivity", () => {
      renderPage(sampleCoupons);

      fireEvent.change(screen.getByPlaceholderText(/Search coupon code/i), {
        target: { value: "laptop" },
      });

      expect(screen.getByText("LAPTOP10")).toBeInTheDocument();
    });

    it("trims whitespace from the search query", () => {
      renderPage(sampleCoupons);

      fireEvent.change(screen.getByPlaceholderText(/Search coupon code/i), {
        target: { value: "  LAPTOP10  " },
      });

      expect(screen.getByText("LAPTOP10")).toBeInTheDocument();
    });

    it("filters active coupons", () => {
      renderPage(sampleCoupons);

      fireEvent.change(screen.getByDisplayValue("All statuses"), {
        target: { value: "active" },
      });

      expect(screen.getByText("LAPTOP10")).toBeInTheDocument();
      expect(screen.queryByText("SAVE500")).not.toBeInTheDocument();
    });

    it("filters inactive coupons", () => {
      renderPage(sampleCoupons);

      fireEvent.change(screen.getByDisplayValue("All statuses"), {
        target: { value: "inactive" },
      });

      expect(screen.getByText("SAVE500")).toBeInTheDocument();
      expect(screen.queryByText("LAPTOP10")).not.toBeInTheDocument();
    });

    it("combines search and status filters", () => {
      renderPage([
        ...sampleCoupons,
        {
          ...sampleCoupons[0],
          id: "CPN-003",
          code: "LAPTOP20",
          status: "Inactive",
        },
      ]);

      fireEvent.change(screen.getByPlaceholderText(/Search coupon code/i), {
        target: { value: "LAPTOP" },
      });

      fireEvent.change(screen.getByDisplayValue("All statuses"), {
        target: { value: "inactive" },
      });

      expect(screen.getByText("LAPTOP20")).toBeInTheDocument();
      expect(screen.queryByText("LAPTOP10")).not.toBeInTheDocument();
      expect(screen.queryByText("SAVE500")).not.toBeInTheDocument();
    });

    it("shows the empty state when search has no matches", () => {
      renderPage(sampleCoupons);

      fireEvent.change(screen.getByPlaceholderText(/Search coupon code/i), {
        target: { value: "NOTFOUND" },
      });

      expect(screen.getByText(/No coupons found/i)).toBeInTheDocument();
    });

    it("shows the empty state when the selected status has no matches", () => {
      renderPage([{ ...sampleCoupons[0], status: "Active" }]);

      fireEvent.change(screen.getByDisplayValue("All statuses"), {
        target: { value: "inactive" },
      });

      expect(screen.getByText(/No coupons found/i)).toBeInTheDocument();
    });
  });

  // Page actions and notices

  describe("page actions and notices", () => {
    it("clears the current form when Create Coupon is clicked", () => {
      renderPage();

      fillValidCoupon();

      fireEvent.click(
        screen.getByRole("button", { name: /\+ Create Coupon/i })
      );

      expect(screen.getByLabelText(/Coupon code/i)).toHaveValue("");
      expect(
        screen.getByRole("heading", { name: /Create New Coupon/i })
      ).toBeInTheDocument();
    });

    it("clears the current notice when Create Coupon is clicked", () => {
      renderPage();

      fillValidCoupon({ code: "AB" });
      submitForm();

      expect(screen.getByRole("status")).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", { name: /\+ Create Coupon/i })
      );

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("scrolls to the coupon form when Create Coupon is clicked", () => {
      renderPage();

      const scrollSpy = vi.spyOn(
        HTMLElement.prototype,
        "scrollIntoView"
      );

      fireEvent.click(
        screen.getByRole("button", { name: /\+ Create Coupon/i })
      );

      expect(scrollSpy).toHaveBeenCalledWith({
        behavior: "smooth",
        block: "start",
      });
    });

    it("dismisses a success notice", () => {
      renderPage();

      fillValidCoupon();
      submitForm();

      expect(screen.getByRole("status")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "×" }));

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  // Local storage error handling

  describe("localStorage error handling", () => {
    it("shows an error notice when saving a coupon fails", () => {
      renderPage();

      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("Storage is full");
      });

      fillValidCoupon();
      submitForm();

      expect(screen.getByRole("status")).toHaveTextContent(
        /Unable to save coupons/i
      );
    });

    it("does not add a coupon to the catalogue when saving fails", () => {
      renderPage();

      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("Storage is full");
      });

      fillValidCoupon();
      submitForm();

      expect(screen.queryByText("WELCOME10")).not.toBeInTheDocument();
    });
  });
});
