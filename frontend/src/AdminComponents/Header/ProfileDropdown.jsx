import { FiUser, FiSettings, FiLogOut } from "react-icons/fi"

export default function ProfileDropdown({ user, profileUrl, onProfile, onSettings, onLogout }) {
    return (
        <div className="absolute right-0 mt-3 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden">

            {/* User info */}
            <div className="flex items-center gap-3 px-4 py-1 mx-2 border-b-2 border-gray-500">
                {profileUrl ? (
                    <img src={profileUrl} alt="Profile" className="w-9 h-9 rounded-full object-cover" />
                ) : (
                    <div className="w-9 h-9 rounded-full bg-pink-600 text-black font-bold text-sm flex items-center justify-center">
                        {user?.userid?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                )}
                <div className="min-w-0">
                    <p className="text-gray-900 font-semibold text-sm truncate">
                        {user?.userid?.name || "User"}
                    </p>
                    <span className="text-gray-600 text-xs capitalize">
                        {user?.userid?.role?.replace("_", " ") || "Role"}
                    </span>
                </div>
            </div>

            {/* Actions */}
            <div className="p-2 flex flex-col gap-1">
                <button
                    onClick={onProfile}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 text-sm font-medium hover:bg-pink-500 hover:text-black transition"
                >
                    <FiUser size={20} />
                    Profile
                </button>

                {/* <button
                    onClick={onSettings}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 text-sm font-medium hover:bg-pink-500 hover:text-black transition"
                >
                    <FiSettings size={20} />
                    Settings
                </button> */}

                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 text-sm font-medium hover:bg-red-700 hover:text-white transition"
                >
                    <FiLogOut size={20} />
                    Logout
                </button>
            </div>
        </div>
    )
}
