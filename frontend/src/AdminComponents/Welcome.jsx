import { useState } from "react";
import LoginForm from "./Login";
import SignupForm from "./Signup";
import ForgotPassword from "./ForgetPassword";

export default function Welcome() {
  const [view, setView] = useState("login");

  return (
    <div className="relative flex w-screen h-screen">
      {/* <div className="hidden md:block absolute inset-0 md:w-1/2 bg-[rgba(253,193,19)]"> */}
      <div className="hidden md:flex flex-col items-center justify-center absolute inset-0 md:w-1/2 bg-gray-900">
        <img
          src="https://ik.imagekit.io/jaihind/Logo/rheer4ccljqr6acywuoc.webp?updatedAt=1771218677791"
          alt="Background"
          className="w-40 bg-white p-4 object-contain"
        />
        <p className="mt-6 text-2xl font-extrabold tracking-widest uppercase text-white">
          Drive with Power & Passion
        </p>
        <div className="mt-2 w-96 h-1 bg-linear-to-r from-gray-400 to-gray-600 rounded-full"></div>
      </div>

      <div className="relative z-10 flex flex-col md:flex-row w-full h-full">
        <div className="hidden md:flex flex-1"></div>

        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <h1 className="mb-6">
            <img src="https://ik.imagekit.io/jaihind/Logo/rheer4ccljqr6acywuoc.webp?updatedAt=1771218677791" alt="Logo" className="h-20" />
          </h1>

          <div className="w-full max-w-md bg-white border-t-4 border-pink-700 p-8 shadow-lg">
            {view === "login" && (
              <LoginForm
                switchToSignup={() => setView("signup")}
                switchToForgot={() => setView("forgot")}
              />
            )}
            {view === "signup" && (
              <SignupForm switchToLogin={() => setView("login")} />
            )}
            {view === "forgot" && (
              <ForgotPassword onBack={() => setView("login")} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}