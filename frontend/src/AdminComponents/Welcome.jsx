import { useState } from "react";
import LoginForm from "./Login";
import SignupForm from "./Signup";
import ForgotPassword from "./ForgetPassword";

export default function Welcome() {
  const [view, setView] = useState("login");

  return (
    <div className="relative flex w-screen h-screen">
      {/* <div className="hidden md:block absolute inset-0 md:w-1/2 bg-[rgba(253,193,19)]"> */}
      <div className="hidden md:flex flex-col items-center justify-center absolute inset-0 md:w-1/2 bg-gray-300">
        <img
          src="https://ik.imagekit.io/jaihind/Logo/rheer4ccljqr6acywuoc.webp?updatedAt=1771218677791"
          alt="Background"
          className="w-50 h-50 object-fill"
        />
        <p className="mt-6 text-2xl font-extrabold tracking-widest uppercase text-transparent bg-clip-text bg-linear-to-r from-gray-800 via-gray-600 to-gray-900 drop-shadow-md">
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

          <div className="w-full max-w-md bg-white backdrop-blur-lg border border-white/20 rounded-2xl md:ml-4 p-8 shadow-2xl">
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