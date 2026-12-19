import express from "express";
import { loginController, verifyOTPController, resendOTPController, Logout, refreshTokenHandler, forgotPasswordController,uploadUserProfile , getProfileUrl,
         getAllUsers, getUserById, createUser, updateUser, updateUserPassword, deleteUser, getCurrentUser, updateOwnProfile, changeOwnPassword,
} from "../Controllers/userController.js";
import { loginLimiter } from "../Middlewares/rateLimiter.js";
import { verifyToken } from "../Middlewares/verifyJWT.js";
import { verifyRole } from "../Middlewares/verifyRole.js";
import {imageUpload} from '../Middlewares/upload.js'

export const userRoutes = express.Router();

// ==================== AUTH ROUTES ======================================================================
userRoutes.post("/login", loginLimiter, loginController);
userRoutes.post("/forgot-password", forgotPasswordController);
userRoutes.post("/verify-otp", verifyOTPController);
userRoutes.post("/resend-otp", resendOTPController);
userRoutes.post("/logout", Logout);
userRoutes.post("/refresh-token", refreshTokenHandler);
userRoutes.post("/upload/profile",verifyToken, imageUpload.single("profile"), uploadUserProfile);
// Any logged-in user can get their own profile picture URL
userRoutes.get("/get/profile/picture",verifyToken, getProfileUrl);

// ==================== PROFILE ROUTES (Self) ==============================================================
userRoutes.get("/me", verifyToken, getCurrentUser);
userRoutes.put("/me", verifyToken, updateOwnProfile);
userRoutes.put("/me/password", verifyToken, changeOwnPassword);
userRoutes.post("/upload/profile", verifyToken, imageUpload.single("profile"), uploadUserProfile);
userRoutes.get("/get/profile/picture", verifyToken, getProfileUrl);

// ==================== USER MANAGEMENT ROUTES (Admin Only) ===============================================
userRoutes.get("/users", verifyToken, verifyRole(["admin"]), getAllUsers);
userRoutes.get("/users/:id", verifyToken, verifyRole(["admin"]), getUserById);
userRoutes.post("/users", verifyToken, verifyRole(["admin"]), createUser);
userRoutes.put("/users/:id", verifyToken, verifyRole(["admin"]), updateUser);
userRoutes.put("/users/:id/password", verifyToken, verifyRole(["admin"]), updateUserPassword);
userRoutes.delete("/users/:id", verifyToken, verifyRole(["admin"]), deleteUser);
