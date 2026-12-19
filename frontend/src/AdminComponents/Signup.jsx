import { useState } from "react";
import { useForm } from "react-hook-form";
import { useToast } from "../Utility/ToastProvider";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";

const BASE_URL = import.meta.env.VITE_BASE_URL;

export default function SignupForm({ switchToLogin }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    mode: "onChange",
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { showToast } = useToast();

  const password = watch("password");

  const handleSignup = async (data) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Signup failed");

      showToast("Signup successful! You can now login.", "success");
      switchToLogin();
    } catch (err) {
      console.error("Signup error:", err);
      showToast(err.message || "Error in signup", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit(handleSignup)}>
      <h2 className="text-base md:text-lg text-black font-semibold text-center mb-3">
        Please ask Admin to Create An Account!
      </h2>

      {/* <h3 className="text-4xl md:text-4xl  text-yellow-500 font-semibold text-left mb-6">
        Signup
      </h3> */}

      {/* Role */}
      {/* <div>
        <select
          {...register("user_role", { required: "Role is required" })}
          className={`w-full p-2 rounded-2xl border ${errors.user_role
            ? "border-red-500"
            : "border-black/60 focus:border-yellow-400"
            }`}
        >
          <option value="">Select Role</option>
          <option value="employee">Employee</option>
          <option value="super_admin">Manager</option>
        </select>
        {errors.user_role && (
          <p className="text-red-500 text-sm">{errors.user_role.message}</p>
        )}
      </div> */}

      {/* Name */}
      {/* <div>
        <input
          type="text"
          placeholder="Name"
          {...register("name", {
            required: "Name is required",
            minLength: { value: 2, message: "Name must be at least 2 characters" },
            pattern: {
              value: /^[A-Za-z\s]+$/,
              message: "Name can only contain letters and spaces",
            },
          })}
          className={`w-full p-2 rounded-2xl border ${errors.name
            ? "border-red-500"
            : "border-black/60 focus:border-yellow-400"
            }`}
        />
        {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
      </div> */}

      {/* Email */}
      {/* <div>
        <input
          type="email"
          placeholder="Email"
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Invalid email format",
            },
          })}
          className={`w-full p-2 rounded-2xl border ${errors.email
            ? "border-red-500"
            : "border-black/60 focus:border-yellow-400"
            }`}
        />
        {errors.email && (
          <p className="text-red-500 text-sm">{errors.email.message}</p>
        )}
      </div> */}

      {/* Password */}
      {/* <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          {...register("password", {
            required: "Password is required",
            minLength: { value: 8, message: "Password must be at least 8 characters" },
            pattern: {
              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=]).{8,}$/,
              message:
                "Password must contain uppercase, lowercase, number & special character",
            },
          })}
          className={`w-full p-2 pr-10 rounded-2xl border-2 transition-all duration-200 ${errors.password
            ? "border-red-500"
            : "border-black/40 focus:border-yellow-400"
            }`}
        /> */}

        {/* Eye Icon */}
        {/* <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-5 -translate-y-1/2 text-gray-500 hover:text-yellow-500 transition"
        >
          {showPassword ? <AiFillEyeInvisible size={20} /> : <AiFillEye size={20} />}
        </button> */}

        {/* Error Message */}
        {/* {errors.password && (
          <p className="text-red-500 text-sm">{errors.password.message}</p>
        )}
      </div> */}

      {/* Confirm Password */}
      {/* <div>
        <input
          type="password"
          placeholder="Confirm Password"
          {...register("confirm_password", {
            required: "Confirm password is required",
            validate: (value) =>
              value === password || "Passwords do not match",
          })}
          className={`w-full p-2 rounded-2xl border ${errors.confirm_password
            ? "border-red-500"
            : "border-black/60 focus:border-yellow-400"
            }`}
        />
        {errors.confirm_password && (
          <p className="text-red-500 text-sm">
            {errors.confirm_password.message}
          </p>
        )}
      </div> */}

      {/* Submit */}
      {/* <button
        type="submit"
        disabled={loading}
        className={`w-full bg-yellow-500 text-white py-3 rounded-2xl font-semibold hover:bg-yellow-600 transition-colors ${loading && "opacity-70 cursor-not-allowed"
          }`}
      >
        {loading ? "Signing up..." : "Sign Up"}
      </button> */}

      {/* Switch */}
      <p className="text-gray-500 text-center mt-4 text-sm">
        Already have an account?{" "}
        <span
          className="text-pink-600 font-bold cursor-pointer"
          onClick={switchToLogin}
        >
          Login
        </span>
      </p>
    </form>
  );
}
