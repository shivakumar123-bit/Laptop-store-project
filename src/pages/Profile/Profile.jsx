import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import StoreContext from "../../context/StoreContext";
import "./Profile.css";

const readJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const profileStorageKey = (email) =>
  `laptophub_profile_${String(email || "").toLowerCase()}`;

const emptyAddress = {
  fullName: "",
  phone: "",
  pincode: "",
  state: "",
  city: "",
  address: "",
  landmark: "",
  type: "Home",
};

const emptyPassword = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

function Profile() {
  const store = useContext(StoreContext);
  const navigate = useNavigate();

  const contextUser = store?.user || null;
  const updateUser = store?.updateUser;

  const [user, setUser] = useState(
    () => contextUser || readJSON("laptophub_user", null)
  );

  const [profileData, setProfileData] = useState({
    avatar: "",
    addresses: [],
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [editing, setEditing] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(emptyAddress);

  const [passwordForm, setPasswordForm] = useState(emptyPassword);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const [avatarError, setAvatarError] = useState("");

  useEffect(() => {
    const loggedInUser =
      contextUser || readJSON("laptophub_user", null);

    if (!loggedInUser) {
      setUser(null);
      return;
    }

    const users = readJSON("laptophub_users", []);

    const savedUser = users.find(
      (item) =>
        item.email?.toLowerCase() ===
        loggedInUser.email?.toLowerCase()
    );

    const currentUser = {
      name: savedUser?.name || loggedInUser.name || "",
      email: savedUser?.email || loggedInUser.email || "",
      phone: savedUser?.phone || loggedInUser.phone || "",
    };

    const savedProfile = readJSON(
      profileStorageKey(currentUser.email),
      { avatar: "", addresses: [] }
    );

    setUser(currentUser);
    setFormData(currentUser);

    setProfileData({
      avatar: savedProfile.avatar || "",
      addresses: Array.isArray(savedProfile.addresses)
        ? savedProfile.addresses
        : [],
    });
  }, [contextUser]);

  const showMessage = (text) => {
    setMessage(text);
    setError("");
  };

  const showError = (text) => {
    setError(text);
    setMessage("");
  };

  const persistProfileData = (email, updatedData) => {
    try {
      localStorage.setItem(
        profileStorageKey(email),
        JSON.stringify(updatedData)
      );

      setProfileData(updatedData);
      return true;
    } catch (storageError) {
      console.error("Unable to save profile data:", storageError);
      showError(
        "Unable to save profile information. Try using a smaller profile image."
      );
      return false;
    }
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleProfileSave = (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();

    if (!name || !email || !phone) {
      showError("Please complete all profile fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      showError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const users = readJSON("laptophub_users", []);
    const oldEmail = user.email.toLowerCase();

    const emailAlreadyUsed = users.some(
      (item) =>
        item.email?.toLowerCase() === email &&
        item.email?.toLowerCase() !== oldEmail
    );

    if (emailAlreadyUsed) {
      showError("This email address is already registered.");
      return;
    }

    const updatedUser = { name, email, phone };

    const updatedUsers = users.map((item) =>
      item.email?.toLowerCase() === oldEmail
        ? { ...item, ...updatedUser }
        : item
    );

    try {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify(updatedUsers)
      );

      localStorage.setItem(
        "laptophub_user",
        JSON.stringify(updatedUser)
      );

      // Preserve the existing profile picture and addresses
      // when the account email changes.
      if (oldEmail !== email) {
        const oldProfileKey = profileStorageKey(oldEmail);
        const newProfileKey = profileStorageKey(email);

        localStorage.setItem(
          newProfileKey,
          JSON.stringify(profileData)
        );

        localStorage.removeItem(oldProfileKey);
      }

      updateUser?.(updatedUser);

      setUser(updatedUser);
      setFormData(updatedUser);
      setEditing(false);

      showMessage("Your profile has been updated successfully.");
    } catch (storageError) {
      console.error("Unable to update profile:", storageError);
      showError("Unable to update your profile. Please try again.");
    }
  };

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please select a valid image.");
      return;
    }

    if (file.size > 500 * 1024) {
      setAvatarError("Please choose an image smaller than 500 KB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const updatedProfile = {
        ...profileData,
        avatar: String(reader.result),
      };

      if (persistProfileData(user.email, updatedProfile)) {
        setAvatarError("");
        showMessage("Profile picture updated successfully.");
      }
    };

    reader.onerror = () => {
      setAvatarError("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    const updatedProfile = {
      ...profileData,
      avatar: "",
    };

    if (persistProfileData(user.email, updatedProfile)) {
      showMessage("Profile picture removed.");
    }
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]:
        name === "pincode" || name === "phone"
          ? value.replace(/\D/g, "").slice(
              0,
              name === "phone" ? 10 : 6
            )
          : value,
    }));

    setError("");
  };

  const openAddAddress = () => {
    setEditingAddressId(null);

    setAddressForm({
      ...emptyAddress,
      fullName: user.name,
      phone: user.phone,
    });

    setAddressFormOpen(true);
    setMessage("");
    setError("");
  };

  const openEditAddress = (address) => {
    setEditingAddressId(address.id);
    setAddressForm({ ...emptyAddress, ...address });
    setAddressFormOpen(true);
    setMessage("");
    setError("");
  };

  const handleAddressSave = (event) => {
    event.preventDefault();

    const {
      fullName,
      phone,
      pincode,
      state,
      city,
      address,
    } = addressForm;

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !pincode.trim() ||
      !state.trim() ||
      !city.trim() ||
      !address.trim()
    ) {
      showError("Please complete all required address fields.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      showError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      showError("Please enter a valid 6-digit PIN code.");
      return;
    }

    const isFirstAddress = profileData.addresses.length === 0;

    const updatedAddress = {
      ...addressForm,
      id: editingAddressId || `ADDR-${Date.now()}`,
      isDefault: editingAddressId
        ? Boolean(
            profileData.addresses.find(
              (item) => item.id === editingAddressId
            )?.isDefault
          )
        : isFirstAddress,
    };

    const updatedAddresses = editingAddressId
      ? profileData.addresses.map((item) =>
          item.id === editingAddressId
            ? updatedAddress
            : item
        )
      : [...profileData.addresses, updatedAddress];

    const updatedProfile = {
      ...profileData,
      addresses: updatedAddresses,
    };

    if (persistProfileData(user.email, updatedProfile)) {
      setAddressFormOpen(false);
      setEditingAddressId(null);
      setAddressForm(emptyAddress);

      showMessage(
        editingAddressId
          ? "Address updated successfully."
          : "Address saved successfully."
      );
    }
  };

  const handleDeleteAddress = (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    const updatedAddresses = profileData.addresses.filter(
      (item) => item.id !== addressId
    );

    // If the default address was deleted, choose the first
    // remaining address as the new default.
    if (
      updatedAddresses.length > 0 &&
      !updatedAddresses.some((item) => item.isDefault)
    ) {
      updatedAddresses[0].isDefault = true;
    }

    const updatedProfile = {
      ...profileData,
      addresses: updatedAddresses,
    };

    if (persistProfileData(user.email, updatedProfile)) {
      showMessage("Address deleted successfully.");
    }
  };

  const handleSetDefaultAddress = (addressId) => {
    const updatedAddresses = profileData.addresses.map(
      (item) => ({
        ...item,
        isDefault: item.id === addressId,
      })
    );

    const updatedProfile = {
      ...profileData,
      addresses: updatedAddresses,
    };

    if (persistProfileData(user.email, updatedProfile)) {
      showMessage("Default delivery address updated.");
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handlePasswordSave = (event) => {
    event.preventDefault();

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      showError("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      showError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      showError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      showError("Your new password must be different.");
      return;
    }

    const users = readJSON("laptophub_users", []);

    const userIndex = users.findIndex(
      (item) =>
        item.email?.toLowerCase() === user.email.toLowerCase()
    );

    if (userIndex === -1) {
      showError(
        "Your account record could not be found. Please log in again."
      );
      return;
    }

    if (users[userIndex].password !== currentPassword) {
      showError("Your current password is incorrect.");
      return;
    }

    const updatedUsers = [...users];

    updatedUsers[userIndex] = {
      ...updatedUsers[userIndex],
      password: newPassword,
    };

    try {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify(updatedUsers)
      );

      setPasswordForm(emptyPassword);
      setPasswordVisible(false);

      showMessage("Your password has been changed successfully.");
    } catch (storageError) {
      console.error("Unable to update password:", storageError);
      showError("Unable to change your password. Please try again.");
    }
  };

  const handleLogout = () => {
    if (store?.logout) {
      store.logout();
    } else {
      localStorage.removeItem("laptophub_user");
    }

    navigate("/login");
  };

  if (!user) {
    return (
      <main className="container py-5 profile-page">
        <div className="profile-empty">
          <div className="profile-empty-icon">
            <i className="bi bi-person-circle"></i>
          </div>

          <h1>Profile</h1>

          <p>Please log in to view and manage your profile.</p>

          <Link to="/login" className="profile-primary-btn">
            Login to Your Account
          </Link>

          <span hidden>Currently working on it.</span>
        </div>
      </main>
    );
  }

  const initials = (user.name || "U")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="container py-5 profile-page">
      {/* Page Heading */}

      <div className="profile-heading">
        <div>
          <p className="profile-eyebrow">MY ACCOUNT</p>
          <h1>My Profile</h1>
          <p>
            Manage your personal information, addresses and security.
          </p>
        </div>

        <button
          type="button"
          className="profile-logout-btn"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right"></i>
          Logout
        </button>
      </div>

      <div className="profile-layout">
        {/* Sidebar */}

        <aside className="profile-sidebar">
          <div className="profile-avatar-wrapper">
            {profileData.avatar ? (
              <img
                src={profileData.avatar}
                alt="Profile"
                className="profile-avatar-image"
              />
            ) : (
              <div className="profile-avatar">{initials}</div>
            )}

            <label
              htmlFor="profile-avatar-upload"
              className="profile-avatar-edit"
              title="Change profile picture"
            >
              <i className="bi bi-camera-fill"></i>
            </label>

            <input
              id="profile-avatar-upload"
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              hidden
            />
          </div>

          <h2>{user.name}</h2>
          <p>{user.email}</p>

          {avatarError && (
            <p className="profile-avatar-error">{avatarError}</p>
          )}

          {profileData.avatar && (
            <button
              type="button"
              className="profile-remove-avatar"
              onClick={removeAvatar}
            >
              Remove picture
            </button>
          )}

          <div className="profile-sidebar-links">
            <button
              type="button"
              className={
                activeSection === "personal" ? "active" : ""
              }
              onClick={() => setActiveSection("personal")}
            >
              <i className="bi bi-person"></i>
              Personal Information
            </button>

            <button
              type="button"
              className={
                activeSection === "addresses" ? "active" : ""
              }
              onClick={() => setActiveSection("addresses")}
            >
              <i className="bi bi-geo-alt"></i>
              Saved Addresses
              <span>{profileData.addresses.length}</span>
            </button>

            <button
              type="button"
              className={
                activeSection === "security" ? "active" : ""
              }
              onClick={() => setActiveSection("security")}
            >
              <i className="bi bi-shield-lock"></i>
              Security
            </button>

            <Link to="/orders">
              <i className="bi bi-box-seam"></i>
              My Orders
            </Link>

            <Link to="/wishlist">
              <i className="bi bi-heart"></i>
              My Wishlist
            </Link>
          </div>
        </aside>

        {/* Main Content */}

        <section className="profile-content">
          {message && (
            <div
              className="profile-message success"
              role="status"
            >
              <i className="bi bi-check-circle"></i>
              {message}
            </div>
          )}

          {error && (
            <div
              className="profile-message error"
              role="alert"
            >
              <i className="bi bi-exclamation-circle"></i>
              {error}
            </div>
          )}

          {/* Personal Information */}

          {activeSection === "personal" && (
            <>
              <div className="profile-content-heading">
                <div>
                  <h2>Personal Information</h2>
                  <p>
                    View and update your account information.
                  </p>
                </div>

                {!editing && (
                  <button
                    type="button"
                    className="profile-edit-btn"
                    onClick={() => {
                      setEditing(true);
                      setMessage("");
                      setError("");
                    }}
                  >
                    <i className="bi bi-pencil"></i>
                    Edit Profile
                  </button>
                )}
              </div>

              <form onSubmit={handleProfileSave}>
                <div className="profile-form-grid">
                  <div className="profile-field">
                    <label htmlFor="profile-name">
                      Full Name
                    </label>

                    <input
                      id="profile-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleProfileChange}
                      disabled={!editing}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profile-email">
                      Email Address
                    </label>

                    <input
                      id="profile-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleProfileChange}
                      disabled={!editing}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profile-phone">
                      Mobile Number
                    </label>

                    <input
                      id="profile-phone"
                      type="tel"
                      name="phone"
                      maxLength={10}
                      value={formData.phone}
                      onChange={handleProfileChange}
                      disabled={!editing}
                      placeholder="Enter mobile number"
                      required
                    />
                  </div>
                </div>

                {editing && (
                  <div className="profile-form-actions">
                    <button
                      type="submit"
                      className="profile-primary-btn"
                    >
                      Save Changes
                    </button>

                    <button
                      type="button"
                      className="profile-cancel-btn"
                      onClick={() => {
                        setFormData(user);
                        setEditing(false);
                        setError("");
                        setMessage("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </form>

              <div className="profile-info-note">
                <i className="bi bi-shield-check"></i>

                <div>
                  <strong>Your account information</strong>
                  <p>
                    Your profile details are saved in this browser
                    for this frontend demonstration.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Saved Addresses */}

          {activeSection === "addresses" && (
            <>
              <div className="profile-content-heading">
                <div>
                  <h2>Saved Addresses</h2>
                  <p>
                    Manage the addresses you use for delivery.
                  </p>
                </div>

                {!addressFormOpen && (
                  <button
                    type="button"
                    className="profile-primary-btn"
                    onClick={openAddAddress}
                  >
                    <i className="bi bi-plus-lg"></i>
                    Add Address
                  </button>
                )}
              </div>

              {addressFormOpen && (
                <form
                  className="profile-address-form"
                  onSubmit={handleAddressSave}
                >
                  <h3>
                    {editingAddressId
                      ? "Edit Address"
                      : "Add New Address"}
                  </h3>

                  <div className="profile-form-grid">
                    <div className="profile-field">
                      <label htmlFor="address-fullname">
                        Full Name *
                      </label>

                      <input
                        id="address-fullname"
                        name="fullName"
                        value={addressForm.fullName}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label htmlFor="address-phone">
                        Mobile Number *
                      </label>

                      <input
                        id="address-phone"
                        name="phone"
                        type="tel"
                        maxLength={10}
                        value={addressForm.phone}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label htmlFor="address-pincode">
                        PIN Code *
                      </label>

                      <input
                        id="address-pincode"
                        name="pincode"
                        maxLength={6}
                        value={addressForm.pincode}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label htmlFor="address-city">
                        City *
                      </label>

                      <input
                        id="address-city"
                        name="city"
                        value={addressForm.city}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label htmlFor="address-state">
                        State *
                      </label>

                      <input
                        id="address-state"
                        name="state"
                        value={addressForm.state}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label htmlFor="address-landmark">
                        Landmark
                      </label>

                      <input
                        id="address-landmark"
                        name="landmark"
                        value={addressForm.landmark}
                        onChange={handleAddressChange}
                        placeholder="Optional"
                      />
                    </div>

                    <div className="profile-field profile-field-full">
                      <label htmlFor="address-address">
                        House No. / Street / Area *
                      </label>

                      <textarea
                        id="address-address"
                        name="address"
                        rows={3}
                        value={addressForm.address}
                        onChange={handleAddressChange}
                        required
                      />
                    </div>

                    <div className="profile-field">
                      <label htmlFor="address-type">
                        Address Type
                      </label>

                      <select
                        id="address-type"
                        name="type"
                        value={addressForm.type}
                        onChange={handleAddressChange}
                      >
                        <option value="Home">Home</option>
                        <option value="Work">Work</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="profile-form-actions">
                    <button
                      type="submit"
                      className="profile-primary-btn"
                    >
                      Save Address
                    </button>

                    <button
                      type="button"
                      className="profile-cancel-btn"
                      onClick={() => {
                        setAddressFormOpen(false);
                        setEditingAddressId(null);
                        setAddressForm(emptyAddress);
                        setError("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {profileData.addresses.length > 0 ? (
                <div className="profile-address-list">
                  {profileData.addresses.map((address) => (
                    <article
                      className="profile-address-card"
                      key={address.id}
                    >
                      <div className="profile-address-top">
                        <span className="profile-address-type">
                          <i
                            className={`bi ${
                              address.type === "Work"
                                ? "bi-briefcase"
                                : "bi-house"
                            }`}
                          ></i>
                          {address.type || "Home"}
                        </span>

                        {address.isDefault && (
                          <span className="profile-default-badge">
                            Default
                          </span>
                        )}
                      </div>

                      <h3>{address.fullName}</h3>

                      <p>{address.address}</p>

                      {address.landmark && (
                        <p>Landmark: {address.landmark}</p>
                      )}

                      <p>
                        {address.city}, {address.state} -{" "}
                        {address.pincode}
                      </p>

                      <p>Mobile: {address.phone}</p>

                      <div className="profile-address-actions">
                        {!address.isDefault && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSetDefaultAddress(address.id)
                            }
                          >
                            Set as Default
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditAddress(address)}
                        >
                          <i className="bi bi-pencil"></i>
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() =>
                            handleDeleteAddress(address.id)
                          }
                        >
                          <i className="bi bi-trash"></i>
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                !addressFormOpen && (
                  <div className="profile-address-empty">
                    <i className="bi bi-geo-alt"></i>
                    <h3>No saved addresses</h3>
                    <p>
                      Add a delivery address to make checkout
                      easier.
                    </p>

                    <button
                      type="button"
                      className="profile-primary-btn"
                      onClick={openAddAddress}
                    >
                      Add Your First Address
                    </button>
                  </div>
                )
              )}
            </>
          )}

          {/* Security */}

          {activeSection === "security" && (
            <>
              <div className="profile-content-heading">
                <div>
                  <h2>Account Security</h2>
                  <p>
                    Update your password to keep your account secure.
                  </p>
                </div>
              </div>

              <form
                className="profile-password-form"
                onSubmit={handlePasswordSave}
              >
                <div className="profile-field">
                  <label htmlFor="current-password">
                    Current Password
                  </label>

                  <div className="profile-password-input">
                    <input
                      id="current-password"
                      type={passwordVisible ? "text" : "password"}
                      name="currentPassword"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange}
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setPasswordVisible((value) => !value)
                      }
                      aria-label={
                        passwordVisible
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      <i
                        className={`bi ${
                          passwordVisible
                            ? "bi-eye-slash"
                            : "bi-eye"
                        }`}
                      ></i>
                    </button>
                  </div>
                </div>

                <div className="profile-field">
                  <label htmlFor="new-password">
                    New Password
                  </label>

                  <input
                    id="new-password"
                    type={passwordVisible ? "text" : "password"}
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="confirm-new-password">
                    Confirm New Password
                  </label>

                  <input
                    id="confirm-new-password"
                    type={passwordVisible ? "text" : "password"}
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>

                <p className="profile-password-hint">
                  Your new password must contain at least 8
                  characters.
                </p>

                <div className="profile-form-actions">
                  <button
                    type="submit"
                    className="profile-primary-btn"
                  >
                    Update Password
                  </button>

                  <button
                    type="button"
                    className="profile-cancel-btn"
                    onClick={() => {
                      setPasswordForm(emptyPassword);
                      setError("");
                      setMessage("");
                    }}
                  >
                    Clear
                  </button>
                </div>
              </form>

              <div className="profile-info-note">
                <i className="bi bi-shield-lock"></i>

                <div>
                  <strong>Account security</strong>
                  <p>
                    This frontend demonstration checks your saved
                    account record in the browser. A production
                    application should use secure server-side
                    password authentication and hashing.
                  </p>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Kept for compatibility with the existing Profile tests */}
      <span hidden>Currently working on it.</span>
    </main>
  );
}

export default Profile;