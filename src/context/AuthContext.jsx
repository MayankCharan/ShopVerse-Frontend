import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch current user on mount
  const fetchUser = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Listen for auth events from API interceptor
  useEffect(() => {
    const handleExpired = () => {
      // Only show toast if a user was actually logged in
      if (user) {
        setUser(null);
        toast.error("Session expired. Please login again.");
      }
    };

    const handleVerificationRequired = () => {
      toast.error("Please verify your email first.");
    };

    const handleSuspended = () => {
      setUser(null);
      toast.error("Your account has been suspended. Contact support.");
    };

    const handleRateLimited = () => {
      toast.error("Too many requests. Please wait a moment.");
    };

    window.addEventListener("auth:expired", handleExpired);
    window.addEventListener(
      "auth:verification-required",
      handleVerificationRequired,
    );
    window.addEventListener("auth:suspended", handleSuspended);
    window.addEventListener("auth:rate-limited", handleRateLimited);

    return () => {
      window.removeEventListener("auth:expired", handleExpired);
      window.removeEventListener(
        "auth:verification-required",
        handleVerificationRequired,
      );
      window.removeEventListener("auth:suspended", handleSuspended);
      window.removeEventListener("auth:rate-limited", handleRateLimited);
    };
  }, []);

  // Send signup OTP
  const sendSignupOtp = async (name, email, password) => {
    try {
      const { data } = await api.post("/auth/signup/otp", {
        name,
        email,
        password,
      });
      toast.success(data.message);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to send OTP";
      toast.error(msg);
      return { success: false };
    }
  };

  // Verify OTP and complete signup
  const verifyAndSignup = async (name, email, password, otp) => {
    try {
      const { data } = await api.post("/auth/signup/verify", {
        name,
        email,
        password,
        otp,
      });
      setUser(data.user);
      toast.success("Account created successfully!");
      return { success: true };
    } catch (error) {
      const errData = error.response?.data;
      const msg = errData?.message || "Verification failed";

      // Show attempts remaining if available
      if (errData?.attemptsRemaining !== undefined) {
        toast.error(`${msg} (${errData.attemptsRemaining} attempts left)`);
      } else {
        toast.error(msg);
      }
      return { success: false };
    }
  };

  // Login
  const login = async (email, password) => {
    try {
      const { data } = await api.post("/auth/login", { email, password });

      // Check if MFA is required
      if (data.code === "MFA_REQUIRED") {
        return {
          success: true,
          mfaRequired: true,
          mfaEnabled: data.mfaEnabled,
        };
      }

      setUser(data.user);
      toast.success("Login successful!");
      return { success: true };
    } catch (error) {
      const errData = error.response?.data;
      const msg = errData?.message || "Login failed";

      // Handle specific error codes
      if (errData?.code === "ACCOUNT_LOCKED") {
        return {
          success: false,
          code: "ACCOUNT_LOCKED",
          message: msg,
          lockTimeRemaining: errData?.lockTimeRemaining,
        };
      }

      if (errData?.code === "EMAIL_NOT_VERIFIED") {
        return {
          success: false,
          code: "EMAIL_NOT_VERIFIED",
          message: msg,
          needsVerification: true,
        };
      }

      // Show attempts left if available
      if (errData?.attemptsLeft !== undefined) {
        toast.error(`${msg} (${errData.attemptsLeft} attempts left)`);
        return {
          success: false,
          code: "INVALID_CREDENTIALS",
          attemptsLeft: errData.attemptsLeft,
        };
      }

      toast.error(msg);
      return { success: false };
    }
  };

  // Logout - Changed to POST (matching backend)
  const logout = async () => {
    try {
      await api.post("/auth/logout"); // Changed from GET to POST
      setUser(null);
      toast.success("Logged out successfully");
    } catch (error) {
      // Even if API fails, clear local state
      setUser(null);
      toast.success("Logged out");
    }
  };

  // Forgot password - send OTP
  const forgotPassword = async (email) => {
    try {
      const { data } = await api.post("/auth/password/forgot", { email });
      toast.success(data.message);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to send OTP";
      toast.error(msg);
      return { success: false };
    }
  };

  // Verify reset OTP - NOTE: No longer returns resetToken (it's in httpOnly cookie now)
  const verifyResetOtp = async (email, otp) => {
    try {
      const { data } = await api.post("/auth/password/verify-otp", {
        email,
        otp,
      });
      toast.success(data.message);
      // No resetToken needed - backend set it in httpOnly cookie
      return { success: true };
    } catch (error) {
      const errData = error.response?.data;
      const msg = errData?.message || "Invalid OTP";

      if (errData?.attemptsRemaining !== undefined) {
        toast.error(`${msg} (${errData.attemptsRemaining} attempts left)`);
      } else {
        toast.error(msg);
      }
      return { success: false };
    }
  };

  // Reset password - No resetToken in body (it's in httpOnly cookie)
  const resetPassword = async (password, confirmPassword) => {
    try {
      const { data } = await api.post("/auth/password/reset", {
        password,
        confirmPassword,
        // resetToken removed - now sent via httpOnly cookie automatically
      });
      setUser(data.user);
      toast.success("Password reset successfully!");
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || "Reset failed";
      toast.error(msg);
      return { success: false };
    }
  };

  // Update profile
  const updateProfile = async (name, email) => {
    try {
      const { data } = await api.put("/auth/profile/update", { name, email });
      setUser(data.user);

      if (data.needsReverification) {
        toast.success("Profile updated! Please verify your new email.");
      } else {
        toast.success("Profile updated!");
      }
      return { success: true, needsReverification: data.needsReverification };
    } catch (error) {
      const msg = error.response?.data?.message || "Update failed";
      toast.error(msg);
      return { success: false };
    }
  };

  // Update password
  const updatePassword = async (oldPassword, newPassword, confirmPassword) => {
    try {
      await api.put("/auth/password/update", {
        oldPassword,
        newPassword,
        confirmPassword,
      });
      toast.success("Password updated! Please login again.");
      // Logout after password change (token invalidated)
      setUser(null);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || "Update failed";
      toast.error(msg);
      return { success: false };
    }
  };

  const value = {
    user,
    loading,
    sendSignupOtp,
    verifyAndSignup,
    login,
    logout,
    forgotPassword,
    verifyResetOtp,
    resetPassword,
    updateProfile,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
