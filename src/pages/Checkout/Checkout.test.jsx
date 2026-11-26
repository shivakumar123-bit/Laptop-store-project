
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Checkout from "./Checkout";

const { mockUseStore, mockNavigate } = vi.hoisted(() => ({
  mockUseStore: vi.fn(),
  mockNavigate: vi.fn(),
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: mockUseStore,
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockPlaceOrder = vi.fn();
const mockSetMessage = vi.fn();

const sampleProduct = {
  id: 1,
  name: "ASUS TUF Gaming F15",
  brand: "ASUS",
  category: "Gaming",
  price: 74999,
  image: "https://example.com/asus.jpg",
  quantity: 1,
  stockQuantity: 10,
};

const secondProduct = {
  id: 2,
  name: "HP Pavilion 15",
  brand: "HP",
  category: "Student",
  price: 39999,
  image: "https://example.com/hp.jpg",
  quantity: 2,
  stockQuantity: 15,
};

const validFormData = {
  fullName: "John Doe",
  email: "john@example.com",
  phone: "9876543210",
  address: "House 12, Main Road",
  city: "Hyderabad",
  state: "Telangana",
  pincode: "500001",
};

const validCoupon = {
  id: "coupon-1",
  code: "SAVE10",
  status: "Active",
  discountType: "percentage",
  discountValue: 10,
  minOrderValue: 0,
  maxDiscount: 5000,
  usageLimit: "",
  usedCount: 0,
};

function createStore(overrides = {}) {
  return {
    cart: [sampleProduct],
    user: null,
    placeOrder: mockPlaceOrder,
    setMessage: mockSetMessage,
    ...overrides,
  };
}

function renderCheckout(storeOverrides = {}) {
  mockUseStore.mockReturnValue(createStore(storeOverrides));

  return render(
    <MemoryRouter>
      <Checkout />
    </MemoryRouter>
  );
}

function fillValidForm() {
  fireEvent.change(screen.getByLabelText(/full name/i), {
    target: { value: validFormData.fullName },
  });

  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: validFormData.email },
  });

  fireEvent.change(screen.getByLabelText(/mobile number/i), {
    target: { value: validFormData.phone },
  });

  fireEvent.change(screen.getByLabelText(/full address/i), {
    target: { value: validFormData.address },
  });

  fireEvent.change(screen.getByLabelText(/^city/i), {
    target: { value: validFormData.city },
  });

  fireEvent.change(screen.getByLabelText(/^state/i), {
    target: { value: validFormData.state },
  });

  fireEvent.change(screen.getByLabelText(/pin code/i), {
    target: { value: validFormData.pincode },
  });
}

function submitOrder() {
  fireEvent.click(
    screen.getByRole("button", {
      name: /place order/i,
    })
  );
}

function saveCoupons(coupons) {
  localStorage.setItem(
    "laptophub_coupons",
    JSON.stringify(coupons)
  );
}

function applyCoupon(code) {
  fireEvent.change(screen.getByLabelText(/have a coupon code/i), {
    target: { value: code },
  });

  fireEvent.click(
    screen.getByRole("button", {
      name: /^apply$/i,
    })
  );
}

function expectPrice(price) {
  expect(
    screen.getAllByText(price).length
  ).toBeGreaterThan(0);
}

beforeEach(() => {
  cleanup();

  vi.clearAllMocks();
  mockUseStore.mockReset();
  mockNavigate.mockReset();

  localStorage.clear();

  mockPlaceOrder.mockReturnValue({
    id: "ORDER-001",
    orderNumber: "LH-ORDER-001",
  });

  Object.defineProperty(window, "scrollTo", {
    configurable: true,
    writable: true,
    value: vi.fn(),
  });
});

describe("Checkout", () => {
  describe("Empty cart rendering", () => {
    it("renders the empty cart message when cart is empty", () => {
      renderCheckout({ cart: [] });

      expect(
        screen.getByRole("heading", {
          name: "Your Cart Is Empty",
        })
      ).toBeInTheDocument();
    });

    it("renders the empty cart description", () => {
      renderCheckout({ cart: [] });

      expect(
        screen.getByText(/add some laptops before proceeding to checkout/i)
      ).toBeInTheDocument();
    });

    it("renders the Explore Laptops link", () => {
      renderCheckout({ cart: [] });

      expect(
        screen.getByRole("link", {
          name: /explore laptops/i,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("does not render the checkout form when cart is empty", () => {
      renderCheckout({ cart: [] });

      expect(
        screen.queryByRole("heading", {
          name: "Customer Information",
        })
      ).not.toBeInTheDocument();
    });

    it("handles a null cart safely", () => {
      renderCheckout({ cart: null });

      expect(
        screen.getByRole("heading", {
          name: "Your Cart Is Empty",
        })
      ).toBeInTheDocument();
    });

    it("handles an undefined cart safely", () => {
      renderCheckout({ cart: undefined });

      expect(
        screen.getByRole("heading", {
          name: "Your Cart Is Empty",
        })
      ).toBeInTheDocument();
    });
  });

  describe("Checkout page rendering", () => {
    it("renders the Checkout heading", () => {
      renderCheckout();

      expect(
        screen.getByRole("heading", {
          name: "Checkout",
        })
      ).toBeInTheDocument();
    });

    it("renders the LaptopHub checkout eyebrow", () => {
      renderCheckout();

      expect(
        screen.getByText("LAPTOPHUB CHECKOUT")
      ).toBeInTheDocument();
    });

    it("renders the checkout description", () => {
      renderCheckout();

      expect(
        screen.getByText(
          "Review your order and complete your delivery details."
        )
      ).toBeInTheDocument();
    });

    it("renders the Edit Cart link", () => {
      renderCheckout();

      expect(
        screen.getByRole("link", {
          name: /edit cart/i,
        })
      ).toHaveAttribute("href", "/cart");
    });

    it("renders all checkout progress steps", () => {
      renderCheckout();

      expect(screen.getByText("Cart")).toBeInTheDocument();

      expect(
        screen.getAllByText("Checkout").length
      ).toBeGreaterThan(0);

      expect(
        screen.getByText("Confirmation")
      ).toBeInTheDocument();
    });

    it("renders Customer Information section", () => {
      renderCheckout();

      expect(
        screen.getByRole("heading", {
          name: "Customer Information",
        })
      ).toBeInTheDocument();
    });

    it("renders Delivery Address section", () => {
      renderCheckout();

      expect(
        screen.getByRole("heading", {
          name: "Delivery Address",
        })
      ).toBeInTheDocument();
    });

    it("renders Delivery Options section", () => {
      renderCheckout();

      expect(
        screen.getByRole("heading", {
          name: "Delivery Options",
        })
      ).toBeInTheDocument();
    });

    it("renders Payment Method section", () => {
      renderCheckout();

      expect(
        screen.getByRole("heading", {
          name: "Payment Method",
        })
      ).toBeInTheDocument();
    });

    it("renders Additional Instructions section", () => {
      renderCheckout();

      expect(
        screen.getByRole("heading", {
          name: "Additional Instructions",
        })
      ).toBeInTheDocument();
    });

    it("renders the Order Summary", () => {
      renderCheckout();

      expect(
        screen.getByRole("heading", {
          name: "Order Summary",
        })
      ).toBeInTheDocument();
    });
  });

  describe("Customer information", () => {
    it("renders the Full Name input", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/full name/i)
      ).toBeInTheDocument();
    });

    it("renders the Email Address input", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/email address/i)
      ).toBeInTheDocument();
    });

    it("renders the Mobile Number input", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/mobile number/i)
      ).toBeInTheDocument();
    });

    it("updates the full name field", () => {
      renderCheckout();

      const input = screen.getByLabelText(/full name/i);

      fireEvent.change(input, {
        target: { value: "Jane Doe" },
      });

      expect(input).toHaveValue("Jane Doe");
    });

    it("updates the email field", () => {
      renderCheckout();

      const input = screen.getByLabelText(/email address/i);

      fireEvent.change(input, {
        target: { value: "jane@example.com" },
      });

      expect(input).toHaveValue("jane@example.com");
    });

    it("updates the phone field", () => {
      renderCheckout();

      const input = screen.getByLabelText(/mobile number/i);

      fireEvent.change(input, {
        target: { value: "9876543210" },
      });

      expect(input).toHaveValue("9876543210");
    });

    it("removes non-numeric characters from phone input", () => {
      renderCheckout();

      const input = screen.getByLabelText(/mobile number/i);

      fireEvent.change(input, {
        target: { value: "98765-43210" },
      });

      expect(input).toHaveValue("9876543210");
    });

    it("limits phone input to ten characters", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/mobile number/i)
      ).toHaveAttribute("maxLength", "10");
    });

    it("loads customer details from the logged-in user", async () => {
      renderCheckout({
        user: {
          name: "Jane Doe",
          email: "jane@example.com",
          phone: "9876543210",
        },
      });

      await waitFor(() => {
        expect(screen.getByLabelText(/full name/i)).toHaveValue(
          "Jane Doe"
        );

        expect(screen.getByLabelText(/email address/i)).toHaveValue(
          "jane@example.com"
        );

        expect(screen.getByLabelText(/mobile number/i)).toHaveValue(
          "9876543210"
        );
      });
    });

    it("loads customer details from localStorage when context user is absent", async () => {
      localStorage.setItem(
        "laptophub_user",
        JSON.stringify({
          name: "Local User",
          email: "local@example.com",
          phone: "9876543210",
        })
      );

      renderCheckout();

      await waitFor(() => {
        expect(screen.getByLabelText(/full name/i)).toHaveValue(
          "Local User"
        );

        expect(screen.getByLabelText(/email address/i)).toHaveValue(
          "local@example.com"
        );
      });
    });
  });

  describe("Delivery address", () => {
    it("renders the Full Address field", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/full address/i)
      ).toBeInTheDocument();
    });

    it("renders the City field", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/^city/i)
      ).toBeInTheDocument();
    });

    it("renders the State field", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/^state/i)
      ).toBeInTheDocument();
    });

    it("renders the PIN Code field", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/pin code/i)
      ).toBeInTheDocument();
    });

    it("renders the optional Landmark field", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/landmark/i)
      ).toBeInTheDocument();
    });

    it("updates the delivery address", () => {
      renderCheckout();

      const input = screen.getByLabelText(/full address/i);

      fireEvent.change(input, {
        target: { value: "House 12, Main Road" },
      });

      expect(input).toHaveValue("House 12, Main Road");
    });

    it("updates the city field", () => {
      renderCheckout();

      const input = screen.getByLabelText(/^city/i);

      fireEvent.change(input, {
        target: { value: "Hyderabad" },
      });

      expect(input).toHaveValue("Hyderabad");
    });

    it("updates the state field", () => {
      renderCheckout();

      const input = screen.getByLabelText(/^state/i);

      fireEvent.change(input, {
        target: { value: "Telangana" },
      });

      expect(input).toHaveValue("Telangana");
    });

    it("removes non-numeric characters from PIN code", () => {
      renderCheckout();

      const input = screen.getByLabelText(/pin code/i);

      fireEvent.change(input, {
        target: { value: "500-001" },
      });

      expect(input).toHaveValue("500001");
    });

    it("limits PIN code input to six characters", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/pin code/i)
      ).toHaveAttribute("maxLength", "6");
    });

    it("renders the Add a New Delivery Address button", () => {
      renderCheckout();

      expect(
        screen.getByRole("button", {
          name: /add a new delivery address/i,
        })
      ).toBeInTheDocument();
    });

    it("clears saved address fields when adding a new address", async () => {
      const user = {
        name: "Jane Doe",
        email: "jane@example.com",
      };

      localStorage.setItem(
        "laptophub_profile_jane@example.com",
        JSON.stringify({
          avatar: "",
          addresses: [
            {
              id: "address-1",
              fullName: "Jane Doe",
              phone: "9876543210",
              address: "Old Street",
              city: "Hyderabad",
              state: "Telangana",
              pincode: "500001",
              landmark: "Near Park",
              isDefault: true,
            },
          ],
        })
      );

      renderCheckout({ user });

      await waitFor(() => {
        expect(
          screen.getByText("Old Street")
        ).toBeInTheDocument();
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: /add a new delivery address/i,
        })
      );

      expect(
        screen.getByLabelText(/full address/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/^city/i)
      ).toHaveValue("");
    });

    it("renders saved addresses for a logged-in user", async () => {
      const user = {
        name: "Jane Doe",
        email: "jane@example.com",
      };

      localStorage.setItem(
        "laptophub_profile_jane@example.com",
        JSON.stringify({
          avatar: "",
          addresses: [
            {
              id: "address-1",
              fullName: "Jane Doe",
              phone: "9876543210",
              address: "12 Main Road",
              city: "Hyderabad",
              state: "Telangana",
              pincode: "500001",
              type: "Home",
              isDefault: true,
            },
          ],
        })
      );

      renderCheckout({ user });

      expect(
        await screen.findByText("12 Main Road")
      ).toBeInTheDocument();

      expect(screen.getByText("Default")).toBeInTheDocument();
    });

    it("loads the default saved address into the form", async () => {
      const user = {
        name: "Jane Doe",
        email: "jane@example.com",
      };

      localStorage.setItem(
        "laptophub_profile_jane@example.com",
        JSON.stringify({
          addresses: [
            {
              id: "address-1",
              fullName: "Jane Doe",
              phone: "9876543210",
              address: "12 Main Road",
              city: "Hyderabad",
              state: "Telangana",
              pincode: "500001",
              isDefault: true,
            },
          ],
        })
      );

      renderCheckout({ user });

      await waitFor(() => {
        expect(
          screen.getByRole("radio", {
            name: /jane doe/i,
          })
        ).toBeChecked();
      });
    });
  });

  describe("Form validation", () => {
    it("shows a validation error when full name is empty", () => {
      renderCheckout();

      submitOrder();

      expect(
        screen.getByText("Please enter your full name.")
      ).toBeInTheDocument();
    });

    it("shows a validation error when full name has one character", () => {
      renderCheckout();

      fireEvent.change(screen.getByLabelText(/full name/i), {
        target: { value: "J" },
      });

      submitOrder();

      expect(
        screen.getByText("Please enter your full name.")
      ).toBeInTheDocument();
    });

    it("shows a validation error for an invalid email", () => {
      renderCheckout();

      fireEvent.change(screen.getByLabelText(/email address/i), {
        target: { value: "invalid-email" },
      });

      submitOrder();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("shows a validation error for an invalid mobile number", () => {
      renderCheckout();

      fireEvent.change(screen.getByLabelText(/mobile number/i), {
        target: { value: "1234567890" },
      });

      submitOrder();

      expect(
        screen.getByText(
          "Enter a valid 10-digit Indian mobile number."
        )
      ).toBeInTheDocument();
    });

    it("shows a validation error when address is empty", () => {
      renderCheckout();

      submitOrder();

      expect(
        screen.getByText("Please enter your delivery address.")
      ).toBeInTheDocument();
    });

    it("shows a validation error when city is empty", () => {
      renderCheckout();

      submitOrder();

      expect(
        screen.getByText("Please enter your city.")
      ).toBeInTheDocument();
    });

    it("shows a validation error when state is empty", () => {
      renderCheckout();

      submitOrder();

      expect(
        screen.getByText("Please enter your state.")
      ).toBeInTheDocument();
    });

    it("shows a validation error for an invalid PIN code", () => {
      renderCheckout();

      fireEvent.change(screen.getByLabelText(/pin code/i), {
        target: { value: "123" },
      });

      submitOrder();

      expect(
        screen.getByText("Enter a valid 6-digit PIN code.")
      ).toBeInTheDocument();
    });

    it("does not place an order when validation fails", () => {
      renderCheckout();

      submitOrder();

      expect(mockPlaceOrder).not.toHaveBeenCalled();
    });

    it("scrolls to the top when validation fails", () => {
      renderCheckout();

      submitOrder();

      expect(window.scrollTo).toHaveBeenCalledWith({
        top: 0,
        behavior: "smooth",
      });
    });

    it("clears a field error when that field is corrected", () => {
      renderCheckout();

      submitOrder();

      expect(
        screen.getByText("Please enter your full name.")
      ).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText(/full name/i), {
        target: { value: "John Doe" },
      });

      expect(
        screen.queryByText("Please enter your full name.")
      ).not.toBeInTheDocument();
    });

    it("accepts valid customer and delivery details", () => {
      renderCheckout();

      fillValidForm();

      submitOrder();

      expect(
        screen.queryByText("Please enter your full name.")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Please enter a valid email address.")
      ).not.toBeInTheDocument();

      expect(mockPlaceOrder).toHaveBeenCalledTimes(1);
    });
  });

  describe("Delivery options", () => {
    it("renders Standard Delivery", () => {
      renderCheckout();

      expect(
        screen.getByRole("radio", {
          name: /standard delivery/i,
        })
      ).toBeInTheDocument();
    });

    it("renders Express Delivery", () => {
      renderCheckout();

      expect(
        screen.getByRole("radio", {
          name: /express delivery/i,
        })
      ).toBeInTheDocument();
    });

    it("selects Standard Delivery by default", () => {
      renderCheckout();

      expect(
        screen.getByRole("radio", {
          name: /standard delivery/i,
        })
      ).toBeChecked();
    });

    it("allows selecting Express Delivery", () => {
      renderCheckout();

      const expressOption = screen.getByRole("radio", {
        name: /express delivery/i,
      });

      fireEvent.click(expressOption);

      expect(expressOption).toBeChecked();
    });

    it("renders the standard delivery charge below the free delivery limit", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      expectPrice("₹499");
    });

    it("provides free standard delivery at the 50000 threshold", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 50000,
            quantity: 1,
          },
        ],
      });

      expect(
        screen.getAllByText("FREE").length
      ).toBeGreaterThan(0);
    });

    it("adds the express delivery charge to standard delivery", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      fireEvent.click(
        screen.getByRole("radio", {
          name: /express delivery/i,
        })
      );

      expectPrice("₹698");
    });

    it("charges the express extra fee when standard delivery is free", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 50000,
            quantity: 1,
          },
        ],
      });

      fireEvent.click(
        screen.getByRole("radio", {
          name: /express delivery/i,
        })
      );

      expectPrice("₹199");
    });
  });

  describe("Payment methods", () => {
    it("renders Cash on Delivery", () => {
      renderCheckout();

      expect(
        screen.getByRole("radio", {
          name: /cash on delivery/i,
        })
      ).toBeInTheDocument();
    });

    it("renders UPI", () => {
      renderCheckout();

      expect(
        screen.getByRole("radio", {
          name: /^upi/i,
        })
      ).toBeInTheDocument();
    });

    it("renders Credit / Debit Card", () => {
      renderCheckout();

      expect(
        screen.getByRole("radio", {
          name: /credit \/ debit card/i,
        })
      ).toBeInTheDocument();
    });

    it("renders Net Banking", () => {
      renderCheckout();

      expect(
        screen.getByRole("radio", {
          name: /net banking/i,
        })
      ).toBeInTheDocument();
    });

    it("selects Cash on Delivery by default", () => {
      renderCheckout();

      expect(
        screen.getByRole("radio", {
          name: /cash on delivery/i,
        })
      ).toBeChecked();
    });

    it("allows selecting UPI", () => {
      renderCheckout();

      const option = screen.getByRole("radio", {
        name: /^upi/i,
      });

      fireEvent.click(option);

      expect(option).toBeChecked();
    });

    it("allows selecting Credit / Debit Card", () => {
      renderCheckout();

      const option = screen.getByRole("radio", {
        name: /credit \/ debit card/i,
      });

      fireEvent.click(option);

      expect(option).toBeChecked();
    });

    it("allows selecting Net Banking", () => {
      renderCheckout();

      const option = screen.getByRole("radio", {
        name: /net banking/i,
      });

      fireEvent.click(option);

      expect(option).toBeChecked();
    });

    it("renders the payment demonstration notice", () => {
      renderCheckout();

      expect(
        screen.getByText(/no real payment is processed/i)
      ).toBeInTheDocument();
    });
  });

  describe("Additional instructions", () => {
    it("renders the additional instructions textarea", () => {
      renderCheckout();

      expect(
        screen.getByPlaceholderText(
          /add delivery instructions/i
        )
      ).toBeInTheDocument();
    });

    it("updates additional instructions", () => {
      renderCheckout();

      const textarea = screen.getByPlaceholderText(
        /add delivery instructions/i
      );

      fireEvent.change(textarea, {
        target: {
          value: "Please call before delivery.",
        },
      });

      expect(textarea).toHaveValue(
        "Please call before delivery."
      );
    });
  });

  describe("Order summary", () => {
    it("renders the cart product name", () => {
      renderCheckout();

      expect(
        screen.getByText(sampleProduct.name)
      ).toBeInTheDocument();
    });

    it("renders the cart product image", () => {
      renderCheckout();

      const image = screen.getByRole("img", {
        name: sampleProduct.name,
      });

      expect(image).toHaveAttribute("src", sampleProduct.image);
    });

    it("renders the product quantity", () => {
      renderCheckout();

      expect(screen.getByText("Quantity: 1")).toBeInTheDocument();
    });

    it("renders the product price", () => {
      renderCheckout();

      expectPrice("₹74,999");
    });

    it("renders multiple products in the summary", () => {
      renderCheckout({
        cart: [sampleProduct, secondProduct],
      });

      expect(
        screen.getByText(sampleProduct.name)
      ).toBeInTheDocument();

      expect(
        screen.getByText(secondProduct.name)
      ).toBeInTheDocument();
    });

    it("calculates the subtotal correctly", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 10000,
            quantity: 2,
          },
        ],
      });

      expectPrice("₹20,000");
    });

    it("calculates the subtotal for multiple products", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 10000,
            quantity: 2,
          },
          {
            ...secondProduct,
            price: 5000,
            quantity: 1,
          },
        ],
      });

      expectPrice("₹25,000");
    });

    it("does not apply automatic discount below 50000", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      expect(
        screen.queryByText("Order discount")
      ).not.toBeInTheDocument();
    });

    it("applies a five percent automatic discount at 50000", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 50000,
            quantity: 1,
          },
        ],
      });

      expect(screen.getByText("Order discount")).toBeInTheDocument();
      expect(screen.getByText("-₹2,500")).toBeInTheDocument();
    });

    it("calculates the total below the free delivery threshold", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      expectPrice("₹20,499");
    });

    it("calculates the total after automatic discount", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 50000,
            quantity: 1,
          },
        ],
      });

      expectPrice("₹47,500");
    });

    it("renders the Place Order button", () => {
      renderCheckout();

      expect(
        screen.getByRole("button", {
          name: /place order/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the Back to Cart link", () => {
      renderCheckout();

      expect(
        screen.getByRole("link", {
          name: /back to cart/i,
        })
      ).toHaveAttribute("href", "/cart");
    });

    it("renders the secure order information", () => {
      renderCheckout();

      expect(
        screen.getByText(/your order details are saved securely/i)
      ).toBeInTheDocument();
    });
  });

  describe("Coupon application", () => {
    it("renders the coupon input", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/have a coupon code/i)
      ).toBeInTheDocument();
    });

    it("renders the Apply button", () => {
      renderCheckout();

      expect(
        screen.getByRole("button", {
          name: /^apply$/i,
        })
      ).toBeInTheDocument();
    });

    it("shows an error when applying an empty coupon", () => {
      renderCheckout();

      fireEvent.click(
        screen.getByRole("button", {
          name: /^apply$/i,
        })
      );

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("Please enter a coupon code.");
    });

    it("shows an error when coupon does not exist", () => {
      renderCheckout();

      applyCoupon("INVALID");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("This coupon code does not exist.");
    });

    it("converts coupon input to uppercase", () => {
      renderCheckout();

      const input = screen.getByLabelText(/have a coupon code/i);

      fireEvent.change(input, {
        target: { value: "save10" },
      });

      expect(input).toHaveValue("SAVE10");
    });

    it("applies a valid percentage coupon", () => {
      saveCoupons([validCoupon]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent(
        "Coupon SAVE10 applied successfully."
      );

      expect(
        screen.getByText("SAVE10 is applied")
      ).toBeInTheDocument();
    });

    it("applies a fixed amount coupon", () => {
      saveCoupons([
        {
          ...validCoupon,
          code: "FLAT500",
          discountType: "fixed",
          discountValue: 500,
          maxDiscount: "",
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("FLAT500");

      expect(
        screen.getByText("Coupon (FLAT500)")
      ).toBeInTheDocument();

      expect(screen.getByText("-₹500")).toBeInTheDocument();
    });

    it("shows an error when coupon is inactive", () => {
      saveCoupons([
        {
          ...validCoupon,
          status: "Inactive",
        },
      ]);

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("This coupon is currently inactive.");
    });

    it("shows an error when coupon has not started yet", () => {
      saveCoupons([
        {
          ...validCoupon,
          startDate: "2999-01-01",
        },
      ]);

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("This coupon is not active yet.");
    });

    it("shows an error when coupon has expired", () => {
      saveCoupons([
        {
          ...validCoupon,
          expiryDate: "2000-01-01",
        },
      ]);

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("This coupon has expired.");
    });

    it("shows an error when coupon usage limit is reached", () => {
      saveCoupons([
        {
          ...validCoupon,
          usageLimit: 1,
          usedCount: 1,
        },
      ]);

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent(
        "This coupon has reached its usage limit."
      );
    });

    it("shows an error when subtotal is below the coupon minimum", () => {
      saveCoupons([
        {
          ...validCoupon,
          minOrderValue: 50000,
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent(
        "Minimum order value for this coupon is ₹50,000."
      );
    });

    it("shows an error when coupon discount value is zero", () => {
      saveCoupons([
        {
          ...validCoupon,
          discountValue: 0,
        },
      ]);

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent(
        "This coupon does not have a valid discount."
      );
    });

    it("handles invalid coupon JSON in localStorage", () => {
      localStorage.setItem("laptophub_coupons", "{invalid-json");

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("This coupon code does not exist.");
    });

    it("handles a non-array coupon value in localStorage", () => {
      localStorage.setItem(
        "laptophub_coupons",
        JSON.stringify({ code: "SAVE10" })
      );

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("This coupon code does not exist.");
    });

    it("limits coupon input to thirty characters", () => {
      renderCheckout();

      expect(
        screen.getByLabelText(/have a coupon code/i)
      ).toHaveAttribute("maxLength", "30");
    });

    it("disables coupon input after applying a coupon", () => {
      saveCoupons([validCoupon]);

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByLabelText(/have a coupon code/i)
      ).toBeDisabled();
    });

    it("renders the Remove button after applying a coupon", () => {
      saveCoupons([validCoupon]);

      renderCheckout();

      applyCoupon("SAVE10");

      expect(
        screen.getByRole("button", {
          name: /remove/i,
        })
      ).toBeInTheDocument();
    });

    it("removes an applied coupon", () => {
      saveCoupons([validCoupon]);

      renderCheckout();

      applyCoupon("SAVE10");

      fireEvent.click(
        screen.getByRole("button", {
          name: /remove/i,
        })
      );

      expect(
        screen.getByLabelText(/have a coupon code/i)
      ).toHaveValue("");

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("Coupon removed.");
    });

    it("removes the coupon discount from the total", () => {
      saveCoupons([
        {
          ...validCoupon,
          discountType: "fixed",
          discountValue: 1000,
          maxDiscount: "",
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      expectPrice("₹19,499");

      fireEvent.click(
        screen.getByRole("button", {
          name: /remove/i,
        })
      );

      expectPrice("₹20,499");
    });

    it("does not apply coupon discount above the maximum discount", () => {
      saveCoupons([
        {
          ...validCoupon,
          discountType: "fixed",
          discountValue: 10000,
          maxDiscount: 500,
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      expect(screen.getByText("-₹500")).toBeInTheDocument();
    });

    it("does not allow coupon discount to exceed the eligible amount", () => {
      saveCoupons([
        {
          ...validCoupon,
          discountType: "fixed",
          discountValue: 50000,
          maxDiscount: "",
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      expect(screen.getByText("-₹20,000")).toBeInTheDocument();

      // The coupon reduces the eligible product amount to zero.
      // Standard delivery still costs ₹499.
      expectPrice("₹499");
    });

    it("calculates coupon discount after automatic order discount", () => {
      saveCoupons([
        {
          ...validCoupon,
          discountType: "fixed",
          discountValue: 1000,
          maxDiscount: "",
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 50000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      expect(screen.getByText("-₹2,500")).toBeInTheDocument();
      expect(screen.getByText("-₹1,000")).toBeInTheDocument();
      expectPrice("₹46,500");
    });
  });

  describe("Stock validation", () => {
    it("does not show stock warning when stock is sufficient", () => {
      renderCheckout();

      expect(
        screen.queryByText("Stock update required")
      ).not.toBeInTheDocument();
    });

    it("shows a stock warning when product is out of stock", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            stockQuantity: 0,
          },
        ],
      });

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent("Stock update required");

      expect(
        screen.getAllByText(/out of stock/i).length
      ).toBeGreaterThan(0);
    });

    it("shows a stock warning when requested quantity exceeds stock", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            quantity: 8,
            stockQuantity: 5,
          },
        ],
      });

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent("Only 5 available");
    });

    it("uses default stock when stockQuantity is missing", () => {
      const product = { ...sampleProduct };
      delete product.stockQuantity;

      renderCheckout({
        cart: [product],
      });

      expect(screen.getByText("In stock")).toBeInTheDocument();
    });

    it("disables Place Order when stock issues exist", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            stockQuantity: 0,
          },
        ],
      });

      expect(
        screen.getByRole("button", {
          name: /resolve stock issues/i,
        })
      ).toBeDisabled();
    });

    it("does not place an order when stock issues exist", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            stockQuantity: 0,
          },
        ],
      });

      fillValidForm();

      expect(
        screen.getByRole("button", {
          name: /resolve stock issues/i,
        })
      ).toBeDisabled();

      expect(mockPlaceOrder).not.toHaveBeenCalled();
    });

    it("shows a message when attempting to place an order with stock issues", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            stockQuantity: 0,
          },
        ],
      });

      const form = document.querySelector("form");

      fireEvent.submit(form);

      expect(mockSetMessage).toHaveBeenCalledWith(
        "Please resolve the stock issues before placing your order"
      );
    });

    it("renders the Review Cart link for stock issues", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            stockQuantity: 0,
          },
        ],
      });

      expect(
        screen.getByRole("link", {
          name: /review cart/i,
        })
      ).toHaveAttribute("href", "/cart");
    });
  });

  describe("Order placement", () => {
    it("calls placeOrder with valid order details", () => {
      renderCheckout();

      fillValidForm();
      submitOrder();

      expect(mockPlaceOrder).toHaveBeenCalledTimes(1);

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.customer.fullName).toBe("John Doe");
      expect(orderDetails.customer.email).toBe("john@example.com");
      expect(orderDetails.customer.phone).toBe("9876543210");
    });

    it("includes the delivery address in order details", () => {
      renderCheckout();

      fillValidForm();
      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.deliveryAddress).toEqual({
        address: "House 12, Main Road",
        city: "Hyderabad",
        state: "Telangana",
        pincode: "500001",
        landmark: "",
      });
    });

    it("includes cart items in order details", () => {
      renderCheckout();

      fillValidForm();
      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.items).toHaveLength(1);
      expect(orderDetails.items[0].id).toBe(1);
      expect(orderDetails.items[0].quantity).toBe(1);
    });

    it("includes subtotal in order details", () => {
      renderCheckout();

      fillValidForm();
      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.subtotal).toBe(74999);
    });

    it("includes automatic discount in order details", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 50000,
            quantity: 1,
          },
        ],
      });

      fillValidForm();
      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.automaticDiscount).toBe(2500);
      expect(orderDetails.discount).toBe(2500);
    });

    it("includes the selected payment method in order details", () => {
      renderCheckout();

      fillValidForm();

      fireEvent.click(
        screen.getByRole("radio", {
          name: /^upi/i,
        })
      );

      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.paymentMethod).toBe("UPI");
    });

    it("includes the selected delivery option in order details", () => {
      renderCheckout();

      fillValidForm();

      fireEvent.click(
        screen.getByRole("radio", {
          name: /express delivery/i,
        })
      );

      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.deliveryOption).toBe("Express Delivery");
    });

    it("includes delivery instructions in order details", () => {
      renderCheckout();

      fillValidForm();

      fireEvent.change(
        screen.getByPlaceholderText(/add delivery instructions/i),
        {
          target: {
            value: "Call before delivery.",
          },
        }
      );

      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.instructions).toBe(
        "Call before delivery."
      );
    });

    it("includes total item count in order details", () => {
      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            quantity: 2,
          },
          {
            ...secondProduct,
            quantity: 3,
          },
        ],
      });

      fillValidForm();
      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.totalItems).toBe(5);
    });

    it("includes an order date in order details", () => {
      renderCheckout();

      fillValidForm();
      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(
        new Date(orderDetails.orderDate).toString()
      ).not.toBe("Invalid Date");
    });

    it("navigates to order confirmation after successful order placement", () => {
      const order = {
        id: "ORDER-001",
      };

      mockPlaceOrder.mockReturnValue(order);

      renderCheckout();

      fillValidForm();
      submitOrder();

      expect(mockNavigate).toHaveBeenCalledWith(
        "/order-confirmation",
        {
          state: { order },
        }
      );
    });

    it("does not remain in a loading state after synchronous order failure", () => {
      mockPlaceOrder.mockReturnValue(null);

      renderCheckout();

      fillValidForm();
      submitOrder();

      expect(
        screen.getByRole("button", {
          name: /place order/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.queryByRole("button", {
          name: /placing order/i,
        })
      ).not.toBeInTheDocument();
    });

    it("shows an error when placeOrder returns no order", () => {
      mockPlaceOrder.mockReturnValue(null);

      renderCheckout();

      fillValidForm();
      submitOrder();

      expect(
        screen.getByText(
          "Unable to place your order. Please try again."
        )
      ).toBeInTheDocument();
    });

    it("shows an error when placeOrder throws an exception", () => {
      mockPlaceOrder.mockImplementation(() => {
        throw new Error("Order failed");
      });

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      renderCheckout();

      fillValidForm();
      submitOrder();

      expect(
        screen.getByText(
          "Unable to place your order. Please try again."
        )
      ).toBeInTheDocument();

      consoleError.mockRestore();
    });

    it("does not navigate when order placement fails", () => {
      mockPlaceOrder.mockReturnValue(null);

      renderCheckout();

      fillValidForm();
      submitOrder();

      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe("Coupon usage after order placement", () => {
    it("increments coupon usedCount after successful order placement", () => {
      saveCoupons([
        {
          ...validCoupon,
          discountType: "fixed",
          discountValue: 1000,
          maxDiscount: "",
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      fillValidForm();
      submitOrder();

      const updatedCoupons = JSON.parse(
        localStorage.getItem("laptophub_coupons")
      );

      expect(updatedCoupons[0].usedCount).toBe(1);
    });

    it("updates totalDiscountGiven after successful order placement", () => {
      saveCoupons([
        {
          ...validCoupon,
          discountType: "fixed",
          discountValue: 1000,
          maxDiscount: "",
          totalDiscountGiven: 200,
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      fillValidForm();
      submitOrder();

      const updatedCoupons = JSON.parse(
        localStorage.getItem("laptophub_coupons")
      );

      expect(updatedCoupons[0].totalDiscountGiven).toBe(1200);
    });

    it("does not update coupon usage when order placement fails", () => {
      mockPlaceOrder.mockReturnValue(null);

      saveCoupons([
        {
          ...validCoupon,
          discountType: "fixed",
          discountValue: 1000,
          maxDiscount: "",
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      fillValidForm();
      submitOrder();

      const updatedCoupons = JSON.parse(
        localStorage.getItem("laptophub_coupons")
      );

      expect(updatedCoupons[0].usedCount).toBe(0);
    });

    it("includes coupon information in order details", () => {
      saveCoupons([
        {
          ...validCoupon,
          discountType: "fixed",
          discountValue: 1000,
          maxDiscount: "",
        },
      ]);

      renderCheckout({
        cart: [
          {
            ...sampleProduct,
            price: 20000,
            quantity: 1,
          },
        ],
      });

      applyCoupon("SAVE10");

      fillValidForm();
      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.coupon).toEqual({
        id: "coupon-1",
        code: "SAVE10",
        discountType: "fixed",
        discountValue: 1000,
        discountAmount: 1000,
      });
    });

    it("stores null coupon details when no coupon is applied", () => {
      renderCheckout();

      fillValidForm();
      submitOrder();

      const orderDetails = mockPlaceOrder.mock.calls[0][0];

      expect(orderDetails.coupon).toBeNull();
    });
  });
});
