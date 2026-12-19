import { useState } from "react";
import { useForm } from "react-hook-form";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { useToast } from "../Utility/ToastProvider";

const BASE_URL = import.meta.env.VITE_BASE_URL;

export default function ForgotPassword({ onBack }) {
  const [stage, setStage] = useState("email"); // "email" | "otp" | "password"
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { showToast } = useToast();

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm({ mode: "onChange" });


  const handleEmailSubmit = async (data) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${BASE_URL}/api/v1/user/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      setEmail(data.email);
      showToast("OTP sent to your email!", "success");
      setStage("otp");
      reset();

    } catch (err) {
      //setError(err.message);
      showToast(err.message || "Failed to send OTP", "error");
    } finally {
      setLoading(false);
    }
  };



  const handleOtpSubmit = async (data) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${BASE_URL}/api/v1/user/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: data.otp }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      setStage("password");
      showToast("OTP Verified", "success");
      reset();

    } catch (err) {
      showToast(err.message || "Invalid OTP", "error");

    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/v1/user/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      showToast("OTP resent successfully!", "success");
    } catch (err) {
      showToast(err.message || "Failed to resend OTP", "error");
    } finally {
      setLoading(false);
    }
  };



  const handlePasswordSubmit = async (data) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${BASE_URL}/api/v1/user/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          newPassword: data.newPassword,
          confirmPassword: data.confirmPassword,
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      showToast("Password reset successful!", "success");
      onBack();

    } catch (err) {
      showToast(err.message || "Failed to reset password", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset space-y-5" >

      <h2 className="text-lg text-black font-semibold text-left mb-1">
        {stage === "email"}
        {stage === "otp"}
        {stage === "password"}
      </h2>

      <h3 className="text-4xl text-pink-600 font-semibold text-left mb-8">
        {stage === "email" && "Reset Password"}
        {stage === "otp" && "Enter OTP"}
        {stage === "password" && "New Password"}
      </h3>

      {error && (
        <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
      )}


      {stage === "email" && (
        <form onSubmit={handleSubmit(handleEmailSubmit)} className="space-y-5">
          <div>
            <input
              type="email"
              placeholder="Enter your registered email"
              autoComplete="email"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
              })}
              className={`w-full p-2 rounded-2xl border-2 transition-all duration-200
                  ${errors.email ? "border-red-500" : "border-black/40 focus:border-pink-600"}`}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-pink-600 text-white py-3 rounded-2xl font-semibold
                hover:bg-pink-700 transition-colors ${loading && "opacity-70 cursor-not-allowed"}`}
          >
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>

          <p className="text-gray-500 text-center text-sm">
            Remember your password?{" "}
            <span
              className="text-pink-600 font-bold cursor-pointer"
              onClick={onBack}
            >
              Login
            </span>
          </p>
        </form>
      )}


      {stage === "otp" && (
        <form onSubmit={handleSubmit(handleOtpSubmit)} className="space-y-5">

          <p className="text-sm text-gray-500 -mt-4">
            OTP sent to{" "}
            <span className="text-pink-600 font-semibold">{email}</span>
          </p>

          <div>
            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              {...register("otp", {
                required: "OTP is required",
                minLength: { value: 6, message: "OTP must be 6 digits" },
                maxLength: { value: 6, message: "OTP must be 6 digits" },
                pattern: { value: /^[0-9]{6}$/, message: "OTP must be numeric" },
              })}
              className={`w-full p-2 rounded-2xl border-2 transition-all duration-200
                  tracking-widest text-center text-lg
                  ${errors.otp ? "border-red-500" : "border-black/40 focus:border-pink-600"}`}
            />
            {errors.otp && (
              <p className="text-red-500 text-sm">{errors.otp.message}</p>
            )}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleResendOtp}
            className={`w-full bg-pink-600 text-white py-3 rounded-2xl font-semibold mb-2
                hover:bg-pink-700 transition-colors ${loading && "opacity-70 cursor-not-allowed"}`}
          >
            Resend OTP
          </button>

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-pink-600 text-white py-3 rounded-2xl font-semibold
                hover:bg-pink-700 transition-colors ${loading && "opacity-70 cursor-not-allowed"}`}
          >
            Verify OTP
          </button>

          {/* Wrong email?*/}
          <p className="text-gray-500 text-center text-sm">
            Wrong email?{" "}
            <span
              className="text-pink-600 font-bold cursor-pointer"
              onClick={() => { setStage("email"); setError(""); reset(); }}
            >
              Go Back
            </span>
          </p>
        </form>
      )}

      {/* ========== STAGE 3 — New Password ========== */}
      {stage === "password" && (
        <form onSubmit={handleSubmit(handlePasswordSubmit)} className="space-y-5">

          {/* New Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              autoComplete="new-password"
              {...register("newPassword", {
                required: "Password is required",
                minLength: { value: 8, message: "Minimum 8 characters" },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=]).{8,}$/,
                  message: "Must contain uppercase, lowercase, number & special character",
                },
              })}
              className={`w-full p-2 pr-10 rounded-2xl border-2 transition-all duration-200
                  ${errors.newPassword ? "border-red-500" : "border-black/40 focus:border-pink-600"}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-5 -translate-y-1/2 text-gray-500 hover:text-pink-600 transition"
            >
              {showPassword ? <AiFillEyeInvisible size={20} /> : <AiFillEye size={20} />}
            </button>
            {errors.newPassword && (
              <p className="text-red-500 text-sm">{errors.newPassword.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm Password"
              autoComplete="new-password"
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (val) =>
                  val === watch("newPassword") || "Passwords do not match",
              })}
              className={`w-full p-2 pr-10 rounded-2xl border-2 transition-all duration-200
                  ${errors.confirmPassword ? "border-red-500" : "border-black/40 focus:border-pink-600"}`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-5 -translate-y-1/2 text-gray-500 hover:text-pink-600 transition"
            >
              {showConfirm ? <AiFillEyeInvisible size={20} /> : <AiFillEye size={20} />}
            </button>
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-pink-600 text-white py-3 rounded-2xl font-semibold
                hover:bg-pink-700 transition-colors ${loading && "opacity-70 cursor-not-allowed"}`}
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      )}

    </div>
    // </div>
  );
}