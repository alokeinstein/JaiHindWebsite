import { useDispatch } from 'react-redux'
import { useForm } from 'react-hook-form'
import { login } from '../../Redux/authSlice.js'
import { useState } from 'react'
import { FiX, FiEdit2, FiArrowLeft, FiUser, FiMail, FiBriefcase, FiLock, FiEye, FiEyeOff } from 'react-icons/fi'
import Avatar from './Avatar.jsx'
import { fetchWrapper } from '../../Utility/fetchWrapper.js'


export default function ProfileModal({ user, onClose, profileUrl: initialProfileUrl, onProfileUrlChange }) {
    const dispatch = useDispatch()

    // Safe close — won't crash if parent forgets to pass onClose
    const handleClose = () => typeof onClose === "function" && onClose()

    const [view, setView] = useState("profile")
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    // Initialized from Header prop — no useEffect fetch needed
    const [profileUrl, setProfileUrl] = useState(initialProfileUrl || null)
    const [uploadingPhoto, setUploadingPhoto] = useState(false)

    // react-hook-form
    const { register, handleSubmit, watch, formState: { errors }, setError } = useForm({
        mode: "onChange",
        defaultValues: {
            name: user?.userid?.name || "",
            email: user?.userid?.email || "",
            department: user?.userid?.department || "",
            designation: user?.userid?.designation || "",
            currentPassword: "",
            password: "",
            confirmPassword: "",
        }
    })

    const passwordValue = watch("password");

    // Handle profile picture upload
    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0]
        if (!file) return

        const formData = new FormData()
        formData.append("profile", file)

        setUploadingPhoto(true)
        try {
            const result = await fetchWrapper(
                "/api/v1/user/upload/profile",
                "POST",
                formData,
                true // isFormData — tells fetchWrapper not to set Content-Type
            )

            setProfileUrl(result.file_url)
            onProfileUrlChange?.(result.file_url)

        } catch (err) {
            console.error("Photo upload failed:", err.message)
        } finally {
            setUploadingPhoto(false)
        }
    }

    const onSubmit = async (data) => {
        try {
            setLoading(true)

            // ===== 1. Update Profile (name, designation) =====
            const profilePayload = {}
            if (data.name.trim() !== user?.userid?.name) profilePayload.name = data.name.trim()
            if (data.designation.trim() !== (user?.userid?.designation || "")) profilePayload.designation = data.designation.trim()

            if (Object.keys(profilePayload).length > 0) {
                await fetchWrapper("/api/v1/user/me", "PUT", profilePayload)
            }

            // ===== 2. Change Password (separate API call) =====
            if (data.password) {
                if (!data.currentPassword) {
                    setError("currentPassword", { message: "Current password is required to change password" })
                    setLoading(false)
                    return
                }

                await fetchWrapper("/api/v1/user/me/password", "PUT", {
                    currentPassword: data.currentPassword,
                    newPassword: data.password,
                })
            }

            // ===== 3. Check if any changes were made =====
            if (Object.keys(profilePayload).length === 0 && !data.password) {
                setError("root", { message: "No changes detected" })
                setLoading(false)
                return
            }

            // ===== 4. Update Redux + localStorage =====
            const auth = JSON.parse(localStorage.getItem("auth"))
            const updatedUser = {
                ...user.userid,
                ...(profilePayload.name && { name: profilePayload.name }),
                ...(profilePayload.designation !== undefined && { designation: profilePayload.designation }),
            }
            const updatedAuth = {
                ...auth,
                user: {
                    ...auth.user,
                    userid: updatedUser
                }
            }
            localStorage.setItem("auth", JSON.stringify(updatedAuth))
            dispatch(login({ userid: updatedUser, accessToken: auth?.user?.accessToken || auth?.accessToken }))

            handleClose()

        } catch (err) {
            setError("root", { message: err?.message || "Something went wrong" })
        } finally {
            setLoading(false)
        }
    }

    const inputClass = "w-full bg-white text-gray-900 placeholder-gray-400 rounded-lg pl-9 pr-4 py-2.5 text-sm border border-gray-200 focus:border-pink-400 focus:ring-2 focus:ring-pink-100 focus:outline-none transition"
    const inputErrorClass = "w-full bg-white text-gray-900 placeholder-gray-400 rounded-lg pl-9 pr-4 py-2.5 text-sm border border-red-400 focus:border-red-400 focus:ring-2 focus:ring-red-100 focus:outline-none transition"
    const iconClass = "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"

    return (
        <>
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={handleClose} />

            <div className="fixed inset-0 flex items-center justify-center z-50 px-4">
                <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl relative border border-gray-100 overflow-hidden">

                    {/* ── PROFILE VIEW ── */}
                    {view === "profile" && (
                        <div className="p-6 flex flex-col gap-4">
                            <button onClick={handleClose} className="absolute top-5 right-4 text-gray-400 hover:text-black transition">
                                <FiX size={22} />
                            </button>

                            <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
                                <Avatar
                                    name={user?.userid?.name}
                                    profileUrl={profileUrl}
                                    uploadingPhoto={uploadingPhoto}
                                    onUpload={handlePhotoUpload}
                                />
                                <div>
                                    <p className="text-gray-900 font-bold text-lg leading-tight">
                                        {user?.userid?.name || "Employee"}
                                    </p>
                                    <span className="text-gray-600 text-xs">
                                        {user?.userid?.role?.toUpperCase() || "Role"}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2.5 text-sm">
                                {[
                                    { label: "Email", value: user?.userid?.email },
                                    { label: "Designation", value: user?.userid?.designation },
                                ].map(({ label, value }) => (
                                    <div key={label} className="flex justify-between items-center py-1.5 border-b border-gray-50">
                                        <span className="text-gray-400 font-medium">{label}</span>
                                        <span className="text-gray-800 font-medium">{value || "N/A"}</span>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => setView("edit")}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-pink-600 text-black font-semibold hover:bg-pink-700 transition"
                            >
                                <FiEdit2 size={15} /> Edit Profile
                            </button>
                        </div>
                    )}

                    {/* ── EDIT VIEW ── */}
                    {view === "edit" && (
                        <form onSubmit={handleSubmit(onSubmit)} className="p-2 flex flex-col gap-2">
                            <div className="flex items-center gap-3 border-b border-gray-100 pb-2">
                                <button
                                    type="button"
                                    onClick={() => setView("profile")}
                                    className="text-gray-400 hover:text-black transition"
                                >
                                    <FiArrowLeft size={20} />
                                </button>
                                <h3 className="text-gray-900 font-bold text-lg">Edit Profile</h3>
                                <button type="button" onClick={handleClose} className="absolute top-5 right-4 text-gray-400 hover:text-black transition">
                                    <FiX size={22} />
                                </button>
                            </div>

                            {/* Avatar centered in edit view too */}
                            <div className="flex justify-center">
                                <Avatar
                                    name={user?.userid?.name}
                                    profileUrl={profileUrl}
                                    uploadingPhoto={uploadingPhoto}
                                    onUpload={handlePhotoUpload}
                                />
                            </div>
                            <p className="text-gray-800 text-xs text-center">Click avatar to change. Please wait for few seconds after uploading.</p>

                            <div className="flex flex-col gap-3">

                                {/* Name */}
                                <div>
                                    <div className="relative">
                                        <FiUser className={iconClass} size={15} />
                                        <input
                                            placeholder="Full Name"
                                            className={errors.name ? inputErrorClass : inputClass}
                                            {...register("name", { required: "Name cannot be empty" })}
                                        />
                                    </div>
                                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                                </div>

                                {/* Email (Read-only - backend doesn't allow self-email change) */}
                                <div>
                                    <div className="relative">
                                        <FiMail className={iconClass} size={15} />
                                        <input
                                            type="email"
                                            placeholder="Email"
                                            disabled
                                            className="w-full bg-gray-100 text-gray-500 rounded-lg pl-9 pr-4 py-2.5 text-sm border border-gray-200 cursor-not-allowed"
                                            value={user?.userid?.email || ""}
                                        />
                                    </div>
                                    <p className="text-gray-400 text-xs mt-1">Email cannot be changed</p>
                                </div>

                                {/* Designation */}
                                <div>
                                    <div className="relative">
                                        <FiBriefcase className={iconClass} size={15} />
                                        <input
                                            placeholder="Designation"
                                            className={errors.designation ? inputErrorClass : inputClass}
                                            {...register("designation")}
                                        />
                                    </div>
                                    {errors.designation && <p className="text-red-500 text-xs mt-1">{errors.designation.message}</p>}
                                </div>

                                {/* Password section */}
                                <div className="border-t border-gray-100 pt-3 flex flex-col gap-3">
                                    <p className="text-gray-400 text-xs">Leave password fields blank to keep current</p>

                                    {/* Current Password (Required for password change) */}
                                    <div>
                                        <div className="relative">
                                            <FiLock className={iconClass} size={15} />
                                            <input
                                                type="password"
                                                placeholder="Current Password"
                                                autoComplete="current-password"
                                                className={`${errors.currentPassword ? inputErrorClass : inputClass} pr-10`}
                                                {...register("currentPassword")}
                                            />
                                        </div>
                                        {errors.currentPassword && <p className="text-red-500 text-xs mt-1">{errors.currentPassword.message}</p>}
                                    </div>

                                    {/* New Password */}
                                    <div>
                                        <div className="relative">
                                            <FiLock className={iconClass} size={15} />
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                placeholder="New Password"
                                                autoComplete="new-password"
                                                className={`${errors.password ? inputErrorClass : inputClass} pr-10`}
                                                {...register("password", {
                                                    minLength: { value: 6, message: "Password must be at least 6 characters" }
                                                })}
                                            />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-pink-600 transition">
                                                {showPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                                            </button>
                                        </div>
                                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                                    </div>

                                    {/* Confirm Password */}
                                    <div>
                                        <div className="relative">
                                            <FiLock className={iconClass} size={15} />
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                placeholder="Confirm New Password"
                                                autoComplete="new-password"
                                                className={`${errors.confirmPassword ? inputErrorClass : inputClass} pr-10`}
                                                {...register("confirmPassword", {
                                                    validate: val => !passwordValue || val === passwordValue || "Passwords do not match"
                                                })}
                                            />
                                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-pink-600 transition">
                                                {showConfirmPassword ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                                            </button>
                                        </div>
                                        {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Root level errors (no changes / server error) */}
                            {errors.root && <p className="text-red-500 text-sm">{errors.root.message}</p>}

                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full py-2.5 rounded-lg bg-pink-600 text-black font-bold hover:bg-pink-700 transition ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
                            >
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    )
}