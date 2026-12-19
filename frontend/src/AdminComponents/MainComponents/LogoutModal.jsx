import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../Utility/ToastProvider.jsx";
import { logout } from "../../Redux/authSlice.js";
import { fetchWrapper } from "../../Utility/fetchWrapper.js";
import { useState } from "react";
import { motion } from "framer-motion";

const BASE_URL = import.meta.env.VITE_BASE_URL;

export default function LogoutModal({ onClose }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const user = useSelector((state) => state.auth.user);

    const [isLoading, setIsLoading] = useState(false);

    const handleLogout = async () => {
        setIsLoading(true);

        // Add 1-second delay for smooth UX
        setTimeout(async () => {
            try {
                await fetchWrapper(`/api/v1/user/logout`, "POST", user);
                dispatch(logout());
                showToast("Logout successfully", "success");
                navigate("/");
            } catch (err) {
                showToast("Logout failed. Try again.", "error");
            } finally {
                setIsLoading(false);
            }
        }, 1000);
    };

    return (
        <>
            {/* Background Overlay */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-lg z-40"
                onClick={!isLoading ? onClose : undefined}
            ></div>

            {/* Modal */}
            <div className="fixed inset-0 flex items-center justify-center z-50 px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="bg-gray-100 backdrop-blur-lg rounded-xl p-6 w-full max-w-sm border border-gray-700 shadow-lg text-center"
                >
                    <h2 className="text-slate-800 text-lg font-semibold mb-3">Confirm Logout !!</h2>
                    <p className="text-gray-800 text-sm mb-6">
                        Are you sure you want to log out?
                    </p>

                    <div className="flex justify-center gap-4">

                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            Cancel
                        </button>

                        <button
                            onClick={handleLogout}
                            disabled={isLoading}
                            className={`px-8 py-2 flex items-center justify-center gap-2 rounded-lg font-medium text-white transition-all duration-300 ${isLoading
                                ? "bg-red-700 cursor-pointer opacity-80"
                                : "bg-red-600 hover:bg-red-700 cursor-pointer"
                                }`}
                        >
                            {isLoading ? (
                                <>
                                    {/* Framer Motion Spinner */}
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{
                                            repeat: Infinity,
                                            ease: "linear",
                                            duration: 1,
                                        }}
                                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                                    />
                                    Logging out...
                                </>
                            ) : (
                                "Logout"
                            )}
                        </button>

                    </div>
                </motion.div>
            </div>
        </>
    );
}
