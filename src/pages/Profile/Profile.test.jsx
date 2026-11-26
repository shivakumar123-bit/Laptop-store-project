
import React from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import {
  MemoryRouter,
  Route,
  Routes,
} from "react-router-dom";

import Profile from "./Profile";
import StoreContext from "../../context/StoreContext";

const testUser = {
  name: "Shiva Kumar",
  email: "shiva@example.com",
  phone: "9876543210",
};

const testUsers = [
  {
    ...testUser,
    password: "oldpassword123",
  },
];

const profileKey = "laptophub_profile_shiva@example.com";

const savedAddress = {
  id: "ADDR-1",
  fullName: "Shiva Kumar",
  phone: "9876543210",
  pincode: "500001",
  state: "Telangana",
  city: "Hyderabad",
  address: "House 10, Main Road",
  landmark: "Near City Mall",
  type: "Home",
  isDefault: true,
};

function renderProfile({
  user = testUser,
  addresses = [],
  avatar = "",
  users = testUsers,
  storeOverrides = {},
} = {}) {
  localStorage.setItem("laptophub_users", JSON.stringify(users));

  if (user) {
    localStorage.setItem("laptophub_user", JSON.stringify(user));

    localStorage.setItem(
      `laptophub_profile_${user.email.toLowerCase()}`,
      JSON.stringify({ avatar, addresses })
    );
  }

  const store = {
    user,
    updateUser: vi.fn(),
    logout: vi.fn(),
    ...storeOverrides,
  };

  const result = render(
    <StoreContext.Provider value={store}>
      <MemoryRouter initialEntries={["/profile"]}>
        <Routes>
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<h1>Login Page</h1>} />
          <Route path="/orders" element={<h1>Orders Page</h1>} />
          <Route path="/wishlist" element={<h1>Wishlist Page</h1>} />
        </Routes>
      </MemoryRouter>
    </StoreContext.Provider>
  );

  return { ...result, store };
}

function openSection(name) {
  fireEvent.click(
    screen.getByRole("button", {
      name: new RegExp(name, "i"),
    })
  );
}

// The camera label has a title attribute, not accessible text.
function getAvatarUploadInput() {
  screen.getByTitle("Change profile picture");

  const input = document.getElementById("profile-avatar-upload");

  if (!input) {
    throw new Error("Profile avatar upload input was not found.");
  }

  return input;
}

function fillAddressForm({
  fullName = "Shiva Kumar",
  phone = "9876543210",
  pincode = "500001",
  city = "Hyderabad",
  state = "Telangana",
  address = "Flat 101, Main Road",
} = {}) {
  fireEvent.change(screen.getByLabelText(/Full Name/), {
    target: { value: fullName },
  });

  fireEvent.change(screen.getByLabelText(/Mobile Number/), {
    target: { value: phone },
  });

  fireEvent.change(screen.getByLabelText(/PIN Code/), {
    target: { value: pincode },
  });

  fireEvent.change(screen.getByLabelText(/^City/), {
    target: { value: city },
  });

  fireEvent.change(screen.getByLabelText(/^State/), {
    target: { value: state },
  });

  fireEvent.change(
    screen.getByLabelText(/House No\. \/ Street \/ Area/),
    {
      target: { value: address },
    }
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Profile Component", () => {
  describe("Basic Rendering", () => {
    it("renders the profile page", async () => {
      renderProfile();

      expect(
        await screen.findByRole("heading", { name: "My Profile" })
      ).toBeInTheDocument();
    });

    it("displays the user's name", async () => {
      renderProfile();

      expect(
        await screen.findByRole("heading", {
          name: "Shiva Kumar",
        })
      ).toBeInTheDocument();
    });

    it("displays the user's email", async () => {
      renderProfile();

      expect(
        await screen.findByText("shiva@example.com")
      ).toBeInTheDocument();
    });

    it("displays the user's initials when no picture exists", async () => {
      renderProfile();

      expect(await screen.findByText("SK")).toBeInTheDocument();
    });

    it("renders the logout button", async () => {
      renderProfile();

      expect(
        await screen.findByRole("button", { name: /Logout/i })
      ).toBeInTheDocument();
    });

    it("renders personal information by default", async () => {
      renderProfile();

      expect(
        await screen.findByRole("heading", {
          name: "Personal Information",
        })
      ).toBeInTheDocument();
    });

    it("displays the correct personal information", async () => {
      renderProfile();

      expect(await screen.findByLabelText("Full Name")).toHaveValue(
        "Shiva Kumar"
      );

      expect(screen.getByLabelText("Email Address")).toHaveValue(
        "shiva@example.com"
      );

      expect(screen.getByLabelText("Mobile Number")).toHaveValue(
        "9876543210"
      );
    });

    it("disables profile fields initially", async () => {
      renderProfile();

      expect(await screen.findByLabelText("Full Name")).toBeDisabled();
      expect(screen.getByLabelText("Email Address")).toBeDisabled();
      expect(screen.getByLabelText("Mobile Number")).toBeDisabled();
    });
  });

  describe("Authentication", () => {
    it("shows the login prompt when the user is logged out", async () => {
      renderProfile({
        user: null,
        users: [],
      });

      expect(
        await screen.findByRole("heading", { name: "Profile" })
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "Please log in to view and manage your profile."
        )
      ).toBeInTheDocument();
    });

    it("provides a login link when unauthenticated", async () => {
      renderProfile({
        user: null,
        users: [],
      });

      expect(
        await screen.findByRole("link", {
          name: /Login to Your Account/i,
        })
      ).toHaveAttribute("href", "/login");
    });

    it("logs out through the StoreContext", async () => {
      const { store } = renderProfile();

      fireEvent.click(
        await screen.findByRole("button", { name: /Logout/i })
      );

      expect(store.logout).toHaveBeenCalled();

      expect(
        await screen.findByRole("heading", { name: "Login Page" })
      ).toBeInTheDocument();
    });

    it("removes the local user when logout is unavailable", async () => {
      renderProfile({
        storeOverrides: {
          logout: undefined,
        },
      });

      fireEvent.click(
        await screen.findByRole("button", { name: /Logout/i })
      );

      expect(localStorage.getItem("laptophub_user")).toBeNull();

      expect(
        await screen.findByRole("heading", { name: "Login Page" })
      ).toBeInTheDocument();
    });
  });

  describe("Personal Information", () => {
    it("enables fields when Edit Profile is clicked", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      expect(screen.getByLabelText("Full Name")).toBeEnabled();
      expect(screen.getByLabelText("Email Address")).toBeEnabled();
      expect(screen.getByLabelText("Mobile Number")).toBeEnabled();
    });

    it("updates the user's name", async () => {
      const { store } = renderProfile();

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Shiva Kumar Updated" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Save Changes/i })
      );

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Your profile has been updated successfully."
      );

      expect(
        screen.getByRole("heading", {
          name: "Shiva Kumar Updated",
        })
      ).toBeInTheDocument();

      expect(store.updateUser).toHaveBeenCalledWith({
        name: "Shiva Kumar Updated",
        email: "shiva@example.com",
        phone: "9876543210",
      });
    });

    it("updates the user's phone number", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Mobile Number"), {
        target: { value: "9123456789" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Save Changes/i })
      );

      expect(await screen.findByRole("status")).toHaveTextContent(
        "updated successfully"
      );

      expect(
        JSON.parse(localStorage.getItem("laptophub_user")).phone
      ).toBe("9123456789");
    });

    it("converts the email to lowercase", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "SHIVA@EXAMPLE.COM" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Save Changes/i })
      );

      await screen.findByRole("status");

      expect(
        JSON.parse(localStorage.getItem("laptophub_user")).email
      ).toBe("shiva@example.com");
    });

    it("rejects an empty name", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "   " },
      });

      const form = screen.getByLabelText("Full Name").closest("form");
      fireEvent.submit(form);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please complete all profile fields."
      );
    });

    it("rejects an invalid email", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "invalid-email" },
      });

      // Submit the form directly to run custom component validation.
      // This avoids the browser blocking submission via type="email".
      const form = screen.getByLabelText("Email Address").closest("form");
      fireEvent.submit(form);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please enter a valid email address."
      );
    });

    it("rejects an invalid Indian mobile number", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Mobile Number"), {
        target: { value: "1234567890" },
      });

      const form = screen.getByLabelText("Mobile Number").closest("form");
      fireEvent.submit(form);

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please enter a valid 10-digit Indian mobile number."
      );
    });

    it("rejects an email already registered to another user", async () => {
      renderProfile({
        users: [
          ...testUsers,
          {
            name: "Another User",
            email: "another@example.com",
            phone: "9876543211",
            password: "password123",
          },
        ],
      });

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "another@example.com" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Save Changes/i })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "This email address is already registered."
      );
    });

    it("cancels editing and restores the original values", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Temporary Name" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /^Cancel$/i })
      );

      expect(screen.getByLabelText("Full Name")).toHaveValue(
        "Shiva Kumar"
      );

      expect(screen.getByLabelText("Full Name")).toBeDisabled();
    });

    it("preserves addresses when the account email changes", async () => {
      renderProfile({
        addresses: [savedAddress],
      });

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Edit Profile/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "newemail@example.com" },
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Save Changes/i })
      );

      await screen.findByRole("status");

      const newProfile = JSON.parse(
        localStorage.getItem(
          "laptophub_profile_newemail@example.com"
        )
      );

      expect(newProfile.addresses).toHaveLength(1);
      expect(newProfile.addresses[0].id).toBe("ADDR-1");
      expect(localStorage.getItem(profileKey)).toBeNull();
    });
  });

  describe("Profile Picture", () => {
    it("renders the avatar upload input", async () => {
      renderProfile();

      const input = getAvatarUploadInput();

      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute("type", "file");
      expect(input).toHaveAttribute("accept", "image/*");
    });

    it("displays the saved profile picture", async () => {
      renderProfile({
        avatar: "data:image/png;base64,test-image",
      });

      expect(
        await screen.findByAltText("Profile")
      ).toHaveAttribute("src", "data:image/png;base64,test-image");
    });

    it("uploads a valid image successfully", async () => {
      class MockFileReader {
        readAsDataURL() {
          this.result = "data:image/png;base64,new-image";
          this.onload?.();
        }
      }

      vi.stubGlobal("FileReader", MockFileReader);

      renderProfile();

      const input = getAvatarUploadInput();

      const file = new File(["image-content"], "avatar.png", {
        type: "image/png",
      });

      fireEvent.change(input, {
        target: { files: [file] },
      });

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Profile picture updated successfully."
      );

      expect(
        screen.getByAltText("Profile")
      ).toHaveAttribute(
        "src",
        "data:image/png;base64,new-image"
      );

      const savedProfile = JSON.parse(
        localStorage.getItem(profileKey)
      );

      expect(savedProfile.avatar).toBe(
        "data:image/png;base64,new-image"
      );
    });

    it("rejects a non-image file", async () => {
      renderProfile();

      const input = getAvatarUploadInput();

      const file = new File(["document"], "document.txt", {
        type: "text/plain",
      });

      fireEvent.change(input, {
        target: { files: [file] },
      });

      expect(
        await screen.findByText("Please select a valid image.")
      ).toBeInTheDocument();
    });

    it("rejects an image larger than 500 KB", async () => {
      renderProfile();

      const input = getAvatarUploadInput();

      const file = new File(
        [new Uint8Array(501 * 1024)],
        "large-avatar.png",
        { type: "image/png" }
      );

      fireEvent.change(input, {
        target: { files: [file] },
      });

      expect(
        await screen.findByText(
          "Please choose an image smaller than 500 KB."
        )
      ).toBeInTheDocument();
    });

    it("removes the profile picture", async () => {
      renderProfile({
        avatar: "data:image/png;base64,old-image",
      });

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Remove picture/i,
        })
      );

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Profile picture removed."
      );

      expect(screen.queryByAltText("Profile")).not.toBeInTheDocument();

      expect(
        JSON.parse(localStorage.getItem(profileKey)).avatar
      ).toBe("");
    });
  });

  describe("Profile Navigation", () => {
    it("opens Personal Information", async () => {
      renderProfile();

      openSection("Personal Information");

      expect(
        await screen.findByRole("heading", {
          name: "Personal Information",
        })
      ).toBeInTheDocument();
    });

    it("opens Saved Addresses", async () => {
      renderProfile();

      openSection("Saved Addresses");

      expect(
        await screen.findByRole("heading", {
          name: "Saved Addresses",
        })
      ).toBeInTheDocument();
    });

    it("opens Security", async () => {
      renderProfile();

      openSection("Security");

      expect(
        await screen.findByRole("heading", {
          name: "Account Security",
        })
      ).toBeInTheDocument();
    });

    it("navigates to Orders", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("link", { name: /My Orders/i })
      );

      expect(
        await screen.findByRole("heading", { name: "Orders Page" })
      ).toBeInTheDocument();
    });

    it("navigates to Wishlist", async () => {
      renderProfile();

      fireEvent.click(
        await screen.findByRole("link", { name: /My Wishlist/i })
      );

      expect(
        await screen.findByRole("heading", { name: "Wishlist Page" })
      ).toBeInTheDocument();
    });
  });

  describe("Saved Addresses", () => {
    it("shows the empty address state", async () => {
      renderProfile();

      openSection("Saved Addresses");

      expect(
        await screen.findByRole("heading", {
          name: "No saved addresses",
        })
      ).toBeInTheDocument();
    });

    it("displays saved address details", async () => {
      renderProfile({
        addresses: [savedAddress],
      });

      openSection("Saved Addresses");

      expect(
        await screen.findByText("House 10, Main Road")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Hyderabad, Telangana - 500001")
      ).toBeInTheDocument();

      expect(screen.getByText("Default")).toBeInTheDocument();
    });

    it("opens the add address form", async () => {
      renderProfile();

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Add Address/i,
        })
      );

      expect(
        screen.getByRole("heading", { name: "Add New Address" })
      ).toBeInTheDocument();

      expect(screen.getByLabelText(/Full Name/)).toHaveValue(
        "Shiva Kumar"
      );
    });

    it("saves a new address", async () => {
      renderProfile();

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Add Address/i,
        })
      );

      fillAddressForm();

      fireEvent.click(
        screen.getByRole("button", { name: /Save Address/i })
      );

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Address saved successfully."
      );

      expect(
        screen.getByText("Flat 101, Main Road")
      ).toBeInTheDocument();

      const saved = JSON.parse(localStorage.getItem(profileKey));

      expect(saved.addresses).toHaveLength(1);
      expect(saved.addresses[0].isDefault).toBe(true);
    });

    it("validates an invalid address phone number", async () => {
      renderProfile();

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Add Address/i,
        })
      );

      fillAddressForm({ phone: "1234567890" });

      fireEvent.click(
        screen.getByRole("button", { name: /Save Address/i })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please enter a valid 10-digit mobile number."
      );
    });

    it("validates an invalid PIN code", async () => {
      renderProfile();

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Add Address/i,
        })
      );

      fillAddressForm({ pincode: "12345" });

      fireEvent.click(
        screen.getByRole("button", { name: /Save Address/i })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please enter a valid 6-digit PIN code."
      );
    });

    it("limits the PIN code to six digits", async () => {
      renderProfile();

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Add Address/i,
        })
      );

      fireEvent.change(screen.getByLabelText(/PIN Code/), {
        target: { value: "500001999" },
      });

      expect(screen.getByLabelText(/PIN Code/)).toHaveValue(
        "500001"
      );
    });

    it("limits the address phone number to ten digits", async () => {
      renderProfile();

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Add Address/i,
        })
      );

      fireEvent.change(screen.getByLabelText(/Mobile Number/), {
        target: { value: "987654321099" },
      });

      expect(screen.getByLabelText(/Mobile Number/)).toHaveValue(
        "9876543210"
      );
    });

    it("allows selecting an address type", async () => {
      renderProfile();

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Add Address/i,
        })
      );

      fireEvent.change(screen.getByLabelText("Address Type"), {
        target: { value: "Work" },
      });

      expect(screen.getByLabelText("Address Type")).toHaveValue(
        "Work"
      );
    });

    it("cancels adding an address", async () => {
      renderProfile();

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Add Address/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", { name: /^Cancel$/i })
      );

      expect(
        screen.queryByRole("heading", {
          name: "Add New Address",
        })
      ).not.toBeInTheDocument();
    });

    it("edits an existing address", async () => {
      renderProfile({
        addresses: [savedAddress],
      });

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", { name: /^Edit$/i })
      );

      expect(
        screen.getByRole("heading", { name: "Edit Address" })
      ).toBeInTheDocument();

      fireEvent.change(
        screen.getByLabelText(/House No\. \/ Street \/ Area/),
        {
          target: { value: "Updated Street Address" },
        }
      );

      fireEvent.click(
        screen.getByRole("button", { name: /Save Address/i })
      );

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Address updated successfully."
      );

      expect(
        screen.getByText("Updated Street Address")
      ).toBeInTheDocument();
    });

    it("sets another address as default", async () => {
      const secondAddress = {
        ...savedAddress,
        id: "ADDR-2",
        address: "Second Street",
        isDefault: false,
      };

      renderProfile({
        addresses: [savedAddress, secondAddress],
      });

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", {
          name: /Set as Default/i,
        })
      );

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Default delivery address updated."
      );

      const saved = JSON.parse(localStorage.getItem(profileKey));

      expect(saved.addresses[0].isDefault).toBe(false);
      expect(saved.addresses[1].isDefault).toBe(true);
    });

    it("deletes an address after confirmation", async () => {
      vi.spyOn(window, "confirm").mockReturnValue(true);

      renderProfile({
        addresses: [savedAddress],
      });

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", { name: /Delete/i })
      );

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Address deleted successfully."
      );

      expect(
        screen.getByRole("heading", {
          name: "No saved addresses",
        })
      ).toBeInTheDocument();
    });

    it("does not delete an address when confirmation is cancelled", async () => {
      vi.spyOn(window, "confirm").mockReturnValue(false);

      renderProfile({
        addresses: [savedAddress],
      });

      openSection("Saved Addresses");

      fireEvent.click(
        await screen.findByRole("button", { name: /Delete/i })
      );

      expect(
        screen.getByText("House 10, Main Road")
      ).toBeInTheDocument();

      expect(
        JSON.parse(localStorage.getItem(profileKey)).addresses
      ).toHaveLength(1);
    });

    it("makes the first remaining address default after deleting the default", async () => {
      vi.spyOn(window, "confirm").mockReturnValue(true);

      const secondAddress = {
        ...savedAddress,
        id: "ADDR-2",
        address: "Second Street",
        isDefault: false,
      };

      renderProfile({
        addresses: [savedAddress, secondAddress],
      });

      openSection("Saved Addresses");

      // Find the first address card before selecting its Delete button.
      // This avoids the multiple matching Delete buttons on the page.
      const firstAddress = await screen.findByText(
        "House 10, Main Road"
      );

      const firstAddressCard = firstAddress.closest(
        ".profile-address-card"
      );

      expect(firstAddressCard).not.toBeNull();

      const deleteButton = firstAddressCard.querySelector(
        ".profile-address-actions button.delete"
      );

      expect(deleteButton).not.toBeNull();

      fireEvent.click(deleteButton);

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Address deleted successfully."
      );

      const saved = JSON.parse(localStorage.getItem(profileKey));

      expect(saved.addresses).toHaveLength(1);
      expect(saved.addresses[0].id).toBe("ADDR-2");
      expect(saved.addresses[0].isDefault).toBe(true);
    });
  });

  describe("Security and Password", () => {
    function fillPasswordForm({
      currentPassword = "oldpassword123",
      newPassword = "newpassword123",
      confirmPassword = "newpassword123",
    } = {}) {
      fireEvent.change(screen.getByLabelText("Current Password"), {
        target: { value: currentPassword },
      });

      fireEvent.change(screen.getByLabelText("New Password"), {
        target: { value: newPassword },
      });

      fireEvent.change(
        screen.getByLabelText("Confirm New Password"),
        {
          target: { value: confirmPassword },
        }
      );
    }

    it("renders the security section", async () => {
      renderProfile();

      openSection("Security");

      expect(
        await screen.findByRole("heading", {
          name: "Account Security",
        })
      ).toBeInTheDocument();
    });

    it("displays the password fields", async () => {
      renderProfile();

      openSection("Security");

      expect(
        await screen.findByLabelText("Current Password")
      ).toBeInTheDocument();

      expect(screen.getByLabelText("New Password")).toBeInTheDocument();

      expect(
        screen.getByLabelText("Confirm New Password")
      ).toBeInTheDocument();
    });

    it("changes the password successfully", async () => {
      renderProfile();

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fillPasswordForm();

      fireEvent.click(
        screen.getByRole("button", { name: /Update Password/i })
      );

      expect(await screen.findByRole("status")).toHaveTextContent(
        "Your password has been changed successfully."
      );

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users[0].password).toBe("newpassword123");
    });

    it("rejects an incorrect current password", async () => {
      renderProfile();

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fillPasswordForm({
        currentPassword: "wrongpassword",
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Update Password/i })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Your current password is incorrect."
      );
    });

    it("rejects a password shorter than eight characters", async () => {
      renderProfile();

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fillPasswordForm({
        newPassword: "short",
        confirmPassword: "short",
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Update Password/i })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Your new password must contain at least 8 characters."
      );
    });

    it("rejects mismatched password confirmation", async () => {
      renderProfile();

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fillPasswordForm({
        newPassword: "newpassword123",
        confirmPassword: "differentpassword",
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Update Password/i })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "New password and confirmation do not match."
      );
    });

    it("rejects a new password identical to the current password", async () => {
      renderProfile();

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fillPasswordForm({
        currentPassword: "oldpassword123",
        newPassword: "oldpassword123",
        confirmPassword: "oldpassword123",
      });

      fireEvent.click(
        screen.getByRole("button", { name: /Update Password/i })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Your new password must be different."
      );
    });

    it("shows passwords when visibility is enabled", async () => {
      renderProfile();

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fireEvent.click(
        screen.getByRole("button", { name: "Show password" })
      );

      expect(
        screen.getByLabelText("Current Password")
      ).toHaveAttribute("type", "text");

      expect(
        screen.getByLabelText("New Password")
      ).toHaveAttribute("type", "text");
    });

    it("hides passwords when visibility is disabled", async () => {
      renderProfile();

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fireEvent.click(
        screen.getByRole("button", { name: "Show password" })
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Hide password" })
      );

      expect(
        screen.getByLabelText("Current Password")
      ).toHaveAttribute("type", "password");
    });

    it("clears the password fields", async () => {
      renderProfile();

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fillPasswordForm();

      fireEvent.click(
        screen.getByRole("button", { name: /^Clear$/i })
      );

      expect(
        screen.getByLabelText("Current Password")
      ).toHaveValue("");

      expect(screen.getByLabelText("New Password")).toHaveValue("");

      expect(
        screen.getByLabelText("Confirm New Password")
      ).toHaveValue("");
    });

    it("shows an error when the account record cannot be found", async () => {
      renderProfile({
        users: [],
      });

      openSection("Security");

      await screen.findByLabelText("Current Password");

      fillPasswordForm();

      fireEvent.click(
        screen.getByRole("button", { name: /Update Password/i })
      );

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Your account record could not be found. Please log in again."
      );
    });
  });

  describe("Local Storage", () => {
    it("loads saved addresses from localStorage", async () => {
      renderProfile({
        addresses: [savedAddress],
      });

      openSection("Saved Addresses");

      expect(
        await screen.findByText("House 10, Main Road")
      ).toBeInTheDocument();
    });

    it("loads the saved profile picture", async () => {
      renderProfile({
        avatar: "data:image/png;base64,saved-avatar",
      });

      expect(
        await screen.findByAltText("Profile")
      ).toHaveAttribute(
        "src",
        "data:image/png;base64,saved-avatar"
      );
    });

    it("handles malformed user data", async () => {
      localStorage.setItem("laptophub_user", "{invalid-json");

      render(
        <StoreContext.Provider
          value={{
            user: null,
            logout: vi.fn(),
          }}
        >
          <MemoryRouter>
            <Profile />
          </MemoryRouter>
        </StoreContext.Provider>
      );

      expect(
        await screen.findByRole("heading", { name: "Profile" })
      ).toBeInTheDocument();
    });

    it("handles malformed profile data", async () => {
      localStorage.setItem(
        profileKey,
        "{invalid-json"
      );

      renderProfile();

      expect(
        await screen.findByRole("heading", {
          name: "My Profile",
        })
      ).toBeInTheDocument();

      expect(screen.getByText("SK")).toBeInTheDocument();
    });
  });
});
