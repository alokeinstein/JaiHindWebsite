import { useState, useRef, useEffect } from "react";
import { RiMenu4Line } from "react-icons/ri";
import { FiChevronDown } from "react-icons/fi";
import { useSelector } from "react-redux";
import ProfileDropdown from "./ProfileDropdown";
import ProfileModal from "./ProfileModal";
// import SettingsModal from "../MainComponents/SettingModal";
import LogoutModal from "../MainComponents/LogoutModal";
import SideBar from "../MainComponents/SideBar";
import { fetchWrapper } from "../../Utility/fetchWrapper.js";

export default function Header() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfile, setIsProfile] = useState(false);
  const [isSettings, setIsSettings] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [profileUrl, setProfileUrl] = useState(null)

  const menuRef = useRef();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    const fetchProfilePic = async () => {
      try {
        const data = await fetchWrapper("/api/v1/user/get/profile/picture", "GET")
        if (data?.profile_url) setProfileUrl(data.profile_url)
      } catch (err) {
        console.error("Failed to fetch profile picture:", err)
      }
    }
    fetchProfilePic()
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header className="w-full flex items-center justify-between h-14 md:h-14 px-4 md:px-6 lg:px-8 bg-white border-b border-gray-200 shadow-sm relative z-50">

        {/* ── LEFT SECTION ── */}
        <div className="flex items-center gap-3">

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-gray-100 text-gray-600 transition lg:hidden"
            aria-label="Open menu"
          >
            <RiMenu4Line size={32} />
          </button>

          {/* Logo */}
          <img
            src="https://ik.imagekit.io/jaihind/Logo/rheer4ccljqr6acywuoc.webp?updatedAt=1771218677791"
            alt="Jai Hind Logo"
            className="h-12 w-36 object-contain hidden md:block"
          />
        </div>

        {/* ── CENTER SECTION ── */}

        {/* Logo (Mobile only) */}
        <img
          src="https://ik.imagekit.io/jaihind/Logo/rheer4ccljqr6acywuoc.webp?updatedAt=1771218677791"
          alt="Jai Hind Logo"
          className="h-8 w-auto object-contain md:hidden"
        />

        {/* Project Name (Desktop only) */}
        <span className="hidden md:block text-base font-semibold text-gray-500 tracking-widest uppercase select-none absolute left-1/2 -translate-x-1/2">
          Content Management System
        </span>

        {/* ── RIGHT SECTION ── */}
        <div className="flex items-center gap-4">

          {/* Profile button */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 pl-2 pr-2 py-1 rounded-xl hover:bg-gray-200 transition"
              aria-label="Profile menu"
            >
              {/* Avatar */}
              {profileUrl ? (
                <img
                  src={profileUrl}
                  alt="Profile"
                  className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover ring-2 ring-pink-600"
                />
              ) : (
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-pink-600 text-black font-bold text-sm flex items-center justify-center ring-2 ring-pink-300">
                  {user?.userid?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}

              {/* Welcome — md+ only */}
              <span className="hidden md:block ml-1 text-sm font-semibold text-gray-800">
                Welcome
              </span>

              <FiChevronDown
                size={18}
                className={`hidden md:block text-gray-400 transition-transform duration-200 ${isProfileOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isProfileOpen && (
              <ProfileDropdown
                user={user}
                profileUrl={profileUrl}
                onProfile={() => { setIsProfile(true); setIsProfileOpen(false) }}
                onSettings={() => { setIsSettings(true); setIsProfileOpen(false) }}
                onLogout={() => { setIsLogoutOpen(true); setIsProfileOpen(false) }}
              />
            )}
          </div>
        </div>

      </header>

      {isProfile && (
        <ProfileModal
          user={user}
          profileUrl={profileUrl}
          onProfileUrlChange={setProfileUrl}
          onClose={() => setIsProfile(false)}
        />
      )}
      {isSettings && <SettingsModal onClose={() => setIsSettings(false)} />}
      {isLogoutOpen && <LogoutModal onClose={() => setIsLogoutOpen(false)} />}
      <SideBar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
    </>
  )
}