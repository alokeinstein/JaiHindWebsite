import { pool } from "../DB/DB.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { generateAccessToken, generateRefreshToken } from "../Configs/jwt.js";
import { generateOTP } from "../Utility/otpGenerator.js";
import { sendOTPEmail } from "../Utility/sendOtpEmail.js";
import redis from "../Configs/redisClient.js";
import { uploadToImageKit, deleteFromImageKit } from "../Configs/imageKit.js";



//<-----------------------------Controller to Login---------------------------->
export const loginController = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email & Password are required" });
        }

        const [existuser] = await pool.query(
            "SELECT user_id, name, user_role, email, designation, password FROM users WHERE email = ?",
            [email]
        );

        if (existuser.length === 0) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const user = existuser[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Invalid password!" });
        }

        // Generate OTP
        const otp = generateOTP();

        // Store in Redis with 60 sec expiry
        await redis.setEx(`otp:${user.user_id}`, 60, otp);

        // Send OTP email
        const emailResult = await sendOTPEmail(user.email, otp, user.name);

        if (!emailResult.success) {
            return res.status(500).json({ message: "Failed to send OTP" });
        }

        res.status(200).json({
            success: true,
            message: "OTP sent to your email",
            requiresOTP: true,
            userId: user.user_id,
            email: user.email.replace(/(.{2})(.*)(@.*)/, '$1***$3'),
            expiresIn: 60,
        });

    } catch (error) {
        console.log(error, "error in login");
        res.status(500).json({ message: "Internal Server Error" });
    }
};


//<-----------------------------verify email (Step 1)---------------------------->
export const forgotPasswordController = async (req, res) => {
    const { email } = req.body;

    try {

        const [user] = await pool.execute(
            "SELECT user_id FROM users WHERE email = ?", [email]
        );

        if (user.length === 0) {
            return res.status(404).json({
                message: "No account found with this email"
            });
        }


        const n8nRes = await fetch(process.env.N8N_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
        });

        const n8nData = await n8nRes.json();



        const otp = n8nData.otp;

        await redis.setEx(`otp:${email}`, 30, otp);

        return res.status(200).json({ message: "OTP sent to your email" });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
};

//<-----------------------------Verify OTP (Step 2)---------------------------->
export const verifyOTPController = async (req, res) => {
    try {
        const { userId, otp } = req.body;

        if (!userId || !otp) {
            return res.status(400).json({ message: "User ID and OTP are required" });
        }

        // Get OTP from Redis
        const storedOTP = await redis.get(`otp:${userId}`);

        if (!storedOTP) {
            return res.status(400).json({ message: "OTP expired" });
        }

        if (storedOTP !== otp) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        // Delete OTP
        await redis.del(`otp:${userId}`);

        // Get user
        const [users] = await pool.query(
            "SELECT user_id, name, user_role, email, designation FROM users WHERE user_id = ?",
            [userId]
        );

        if (users.length === 0) {
            return res.status(400).json({ message: "User not found" });
        }

        const user = users[0];

        // Generate tokens
        const accessToken = generateAccessToken({ id: user.user_id, role: user.user_role });
        const refreshToken = generateRefreshToken({ id: user.user_id, role: user.user_role });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "Strict",
            maxAge: 24 * 60 * 60 * 1000,
        });

        res.status(200).json({
            success: true,
            accessToken,
            message: "LOGIN SUCCESSFUL",
            user: {
                id: user.user_id,
                name: user.name,
                role: user.user_role,
                email: user.email,
                designation: user.designation,
            },
        });

    } catch (error) {
        console.log("OTP verification error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

//<-----------------------------Resend OTP---------------------------->
export const resendOTPController = async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({ message: "User ID is required" });
        }

        // Check cooldown
        const ttl = await redis.ttl(`otp:${userId}`);
        if (ttl > 0) {
            return res.status(429).json({ message: `Wait ${ttl}s before resending` });
        }

        // Get user
        const [users] = await pool.query(
            "SELECT user_id, name, email FROM users WHERE user_id = ?",
            [userId]
        );

        if (users.length === 0) {
            return res.status(400).json({ message: "User not found" });
        }

        const user = users[0];
        const otp = generateOTP();

        // Store in Redis
        await redis.setEx(`otp:${userId}`, 60, otp);

        // Send email
        const emailResult = await sendOTPEmail(user.email, otp, user.name);

        if (!emailResult.success) {
            return res.status(500).json({ message: "Failed to send OTP" });
        }

        res.status(200).json({
            success: true,
            message: "New OTP sent",
            expiresIn: 60,
        });

    } catch (error) {
        console.log("Resend OTP error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

//<----------------------------- Controller to Logout ---------------------------->
export const Logout = (req, res) => {
    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: true,
        sameSite: "Strict",
    });
    res.json({ message: "Logged out successfully" });
};

//<----------------------------- Refresh Token Handler -------------------------->
export const refreshTokenHandler = (req, res) => {
    try {
        const token = req.cookies.refreshToken;

        if (!token) {
            return res.status(401).json({ success: false, message: "No Refresh Token" });
        }

        jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, (err, decoded) => {
            if (err) {
                // Clear the invalid/expired refresh token cookie
                res.clearCookie("refreshToken", {
                    httpOnly: true,
                    secure: true,
                    sameSite: "Strict",
                });
                return res.status(403).json({ success: false, message: "Invalid or Expired Refresh Token" });
            }

            const accessToken = generateAccessToken({ id: decoded.id, role: decoded.role });

            res.json({ success: true, accessToken });
        });

    } catch (error) {
        console.error("Refresh Token Error:", error);
        res.status(500).json({ success: false, message: "Failed to refresh token" });
    }
};

//<-----------------------------Controller to upload user profile picture---------------------------->
export const uploadUserProfile = async (req, res) => {
    const id = req.user.id;

    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        const uploadResult = await uploadToImageKit(req.file, "user_profiles");

        if (!uploadResult.success) {
            return res.status(500).json({ message: "Failed to upload image" });
        }

        const [[existingProfile]] = await pool.query(
            "SELECT user_profile, imagekit_file_id FROM user_profiles WHERE user_id = ?",
            [id]
        );

        if (!existingProfile) {
            await pool.query(
                "INSERT INTO user_profiles (user_id, user_profile, imagekit_file_id) VALUES (?, ?, ?)",
                [id, uploadResult.data.url, uploadResult.data.fileId]
            );
        } else {
            // Remove old image
            if (existingProfile.imagekit_file_id) {
                await deleteFromImageKit(existingProfile.imagekit_file_id);
            }
            await pool.query(
                "UPDATE user_profiles SET user_profile = ?, imagekit_file_id = ? WHERE user_id = ?",
                [uploadResult.data.url, uploadResult.data.fileId, id]
            );
        }

        return res.status(200).json({
            message: "Profile picture uploaded successfully",
            file_url: uploadResult.data.url,
        });

    } catch (error) {
        console.error("Upload Profile Error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};



//<-----------------------------Controller to get profile picture URL---------------------------->
export const getProfileUrl = async (req, res) => {
    const userId = req.user.id;
    try {
        const [result] = await pool.query(
            "SELECT user_profile AS profile_url FROM user_profiles WHERE user_id = ?",
            [userId]
        );

        const profile_url = result[0]?.profile_url || null;

        return res.status(200).json({ profile_url });

    } catch (error) {
        console.error("Error fetching profile picture:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// ==================== USER MANAGEMENT FUNCTIONS ====================

//<-----------------------------Get All Users (Admin Only)---------------------------->
export const getAllUsers = async (req, res) => {
    try {
        const [users] = await pool.query(
            `SELECT 
                u.user_id, u.name, u.email, u.user_role, u.designation, u.created_at, u.updated_at,
                up.user_profile as profile_url
             FROM users u
             LEFT JOIN user_profiles up ON u.user_id = up.user_id
             ORDER BY u.created_at DESC`
        );

        res.json({
            success: true,
            data: users.map(user => ({
                id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.user_role,
                designation: user.designation || "",
                profileUrl: user.profile_url || "",
                createdAt: user.created_at,
                updatedAt: user.updated_at,
            })),
        });
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ success: false, message: "Failed to fetch users" });
    }
};

//<-----------------------------Get Single User---------------------------->
export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const [users] = await pool.query(
            `SELECT 
                u.user_id, u.name, u.email, u.user_role, u.designation, u.created_at, u.updated_at,
                up.user_profile as profile_url
             FROM users u
             LEFT JOIN user_profiles up ON u.user_id = up.user_id
             WHERE u.user_id = ?`,
            [id]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const user = users[0];
        res.json({
            success: true,
            data: {
                id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.user_role,
                designation: user.designation || "",
                profileUrl: user.profile_url || "",
                createdAt: user.created_at,
                updatedAt: user.updated_at,
            },
        });
    } catch (error) {
        console.error("Error fetching user:", error);
        res.status(500).json({ success: false, message: "Failed to fetch user" });
    }
};

//<-----------------------------Create New User (Admin Only)---------------------------->
export const createUser = async (req, res) => {
    try {
        const { name, email, password, role, designation } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, email, and password are required" });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: "Invalid email format" });
        }

        // Validate password length
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
        }

        // Validate role
        const validRoles = ["admin", "editor"];
        const userRole = role && validRoles.includes(role) ? role : "editor";

        // Check if email already exists
        const [existingUser] = await pool.query(
            "SELECT user_id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({ success: false, message: "Email already registered" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const [result] = await pool.query(
            `INSERT INTO users (name, email, password, user_role, designation) 
             VALUES (?, ?, ?, ?, ?)`,
            [name.trim(), email.toLowerCase().trim(), hashedPassword, userRole, designation?.trim() || null]
        );

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: {
                id: result.insertId,
                name: name.trim(),
                email: email.toLowerCase().trim(),
                role: userRole,
                designation: designation?.trim() || "",
            },
        });
    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({ success: false, message: "Failed to create user" });
    }
};

//<-----------------------------Update User Details (Admin Only)---------------------------->
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, role, designation } = req.body;

        // Check if user exists
        const [existingUser] = await pool.query(
            "SELECT user_id FROM users WHERE user_id = ?",
            [id]
        );

        if (existingUser.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Validation
        if (!name || !email) {
            return res.status(400).json({ success: false, message: "Name and email are required" });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: "Invalid email format" });
        }

        // Validate role
        const validRoles = ["admin", "editor"];
        const userRole = role && validRoles.includes(role) ? role : "editor";

        // Check if email is taken by another user
        const [emailCheck] = await pool.query(
            "SELECT user_id FROM users WHERE email = ? AND user_id != ?",
            [email, id]
        );

        if (emailCheck.length > 0) {
            return res.status(400).json({ success: false, message: "Email already used by another user" });
        }

        // Update user
        await pool.query(
            `UPDATE users 
             SET name = ?, email = ?, user_role = ?, designation = ?, updated_at = NOW() 
             WHERE user_id = ?`,
            [name.trim(), email.toLowerCase().trim(), userRole, designation?.trim() || null, id]
        );

        res.json({
            success: true,
            message: "User updated successfully",
            data: {
                id: parseInt(id),
                name: name.trim(),
                email: email.toLowerCase().trim(),
                role: userRole,
                designation: designation?.trim() || "",
            },
        });
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ success: false, message: "Failed to update user" });
    }
};

//<-----------------------------Update User Password (Admin Only)---------------------------->
export const updateUserPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { password } = req.body;

        // Check if user exists
        const [existingUser] = await pool.query(
            "SELECT user_id FROM users WHERE user_id = ?",
            [id]
        );

        if (existingUser.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Validation
        if (!password || password.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Update password
        await pool.query(
            "UPDATE users SET password = ?, updated_at = NOW() WHERE user_id = ?",
            [hashedPassword, id]
        );

        res.json({
            success: true,
            message: "Password updated successfully",
        });
    } catch (error) {
        console.error("Error updating password:", error);
        res.status(500).json({ success: false, message: "Failed to update password" });
    }
};

//<-----------------------------Delete User (Admin Only)---------------------------->
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user.id;

        // Prevent self-deletion
        if (parseInt(id) === currentUserId) {
            return res.status(400).json({ success: false, message: "You cannot delete your own account" });
        }

        // Check if user exists
        const [existingUser] = await pool.query(
            "SELECT user_id, user_role FROM users WHERE user_id = ?",
            [id]
        );

        if (existingUser.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Delete user profile picture first (if exists)
        const [profile] = await pool.query(
            "SELECT imagekit_file_id FROM user_profiles WHERE user_id = ?",
            [id]
        );

        if (profile.length > 0 && profile[0].imagekit_file_id) {
            try {
                await deleteFromImageKit(profile[0].imagekit_file_id);
            } catch (err) {
                console.log("Failed to delete profile image:", err);
            }
        }

        // Delete user profile record
        await pool.query("DELETE FROM user_profiles WHERE user_id = ?", [id]);

        // Delete user
        await pool.query("DELETE FROM users WHERE user_id = ?", [id]);

        res.json({
            success: true,
            message: "User deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting user:", error);
        res.status(500).json({ success: false, message: "Failed to delete user" });
    }
};

//<-----------------------------Get Current User Profile---------------------------->
export const getCurrentUser = async (req, res) => {
    try {
        const userId = req.user.id;

        const [users] = await pool.query(
            `SELECT 
                u.user_id, u.name, u.email, u.user_role, u.designation,
                up.user_profile as profile_url
             FROM users u
             LEFT JOIN user_profiles up ON u.user_id = up.user_id
             WHERE u.user_id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        const user = users[0];
        res.json({
            success: true,
            data: {
                id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.user_role,
                designation: user.designation || "",
                profileUrl: user.profile_url || "",
            },
        });
    } catch (error) {
        console.error("Error fetching current user:", error);
        res.status(500).json({ success: false, message: "Failed to fetch user" });
    }
};

//<-----------------------------Update Own Profile---------------------------->
export const updateOwnProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, designation } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: "Name is required" });
        }

        await pool.query(
            "UPDATE users SET name = ?, designation = ?, updated_at = NOW() WHERE user_id = ?",
            [name.trim(), designation?.trim() || null, userId]
        );

        res.json({
            success: true,
            message: "Profile updated successfully",
        });
    } catch (error) {
        console.error("Error updating profile:", error);
        res.status(500).json({ success: false, message: "Failed to update profile" });
    }
};

//<-----------------------------Change Own Password---------------------------->
export const changeOwnPassword = async (req, res) => {
    try {
        const userId = req.user.id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ success: false, message: "Current and new password are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
        }

        // Get current password
        const [users] = await pool.query(
            "SELECT password FROM users WHERE user_id = ?",
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: "Current password is incorrect" });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update password
        await pool.query(
            "UPDATE users SET password = ?, updated_at = NOW() WHERE user_id = ?",
            [hashedPassword, userId]
        );

        res.json({
            success: true,
            message: "Password changed successfully",
        });
    } catch (error) {
        console.error("Error changing password:", error);
        res.status(500).json({ success: false, message: "Failed to change password" });
    }
};

