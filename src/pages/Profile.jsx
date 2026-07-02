import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import toast from "react-hot-toast";
import { HiOutlineShieldCheck, HiOutlineExclamation } from "react-icons/hi";

function Profile() {
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [loading, setLoading] = useState(false);
  const [sellerLoading, setSellerLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put("/auth/profile/update", { name, email });
      setUser(data.user);
      if (data.needsReverification) {
        toast.success("Profile updated! Please verify your new email.");
      } else {
        toast.success("Profile updated successfully");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSeller = async () => {
    setSellerLoading(true);
    try {
      const { data } = await api.post("/auth/request-seller");
      toast.success(data.message);
      // Update local user state to show new status immediately
      setUser({ ...user, sellerRequest: "pending" });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit request");
    } finally {
      setSellerLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    const { oldPassword, newPassword, confirmPassword } = Object.fromEntries(
      new FormData(e.target),
    );

    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      await api.put("/auth/password/update", {
        oldPassword,
        newPassword,
        confirmPassword,
      });
      toast.success("Password updated! Please login again.");
      setTimeout(() => (window.location.href = "/login"), 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">My Profile</h1>

      {/* Profile Update Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">
          Update Information
        </h2>
        <form onSubmit={handleUpdateProfile} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value.toLowerCase().trim())}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Password Change Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">
          Change Password
        </h2>
        <form onSubmit={handlePasswordUpdate} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Current Password
            </label>
            <input
              type="password"
              name="oldPassword"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              New Password
            </label>
            <input
              type="password"
              name="newPassword"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-gray-900 text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Seller Account Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-2">Seller Account</h2>
        <p className="text-sm text-gray-500 mb-6">
          Want to sell your own products on ShopVerse? Apply below and we will
          review your account.
        </p>

        {user?.role === "seller" ? (
          <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
            <HiOutlineShieldCheck className="w-6 h-6 text-green-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-green-800">
                Your seller account is active.
              </p>
              <a
                href="/seller/dashboard"
                className="text-sm text-blue-600 hover:underline font-medium"
              >
                Go to Seller Dashboard →
              </a>
            </div>
          </div>
        ) : user?.sellerRequest === "pending" ? (
          <div className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <HiOutlineExclamation className="w-6 h-6 text-yellow-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-yellow-800">
                Application Under Review
              </p>
              <p className="text-xs text-yellow-700">
                We will email you once approved.
              </p>
            </div>
          </div>
        ) : user?.sellerRequest === "rejected" ? (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
            <HiOutlineExclamation className="w-6 h-6 text-red-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-800">
                Application Rejected
              </p>
              <p className="text-xs text-red-700">
                Please contact support for details.
              </p>
            </div>
          </div>
        ) : (
          <button
            onClick={handleRequestSeller}
            disabled={sellerLoading}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {sellerLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Submitting...
              </>
            ) : (
              "Apply to Become a Seller"
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export default Profile;
