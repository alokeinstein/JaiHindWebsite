import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";

import { MdExpandMore, MdExpandLess, MdDashboard } from "react-icons/md";
import { FaSignOutAlt } from "react-icons/fa";
import { HiOutlineHome } from "react-icons/hi";
import { BiImages, BiSlider } from "react-icons/bi";
import { BsBuildings, BsPeople, BsNewspaper } from "react-icons/bs";
import { RiTeamLine, RiProductHuntLine } from "react-icons/ri";
import { FiUsers, FiSettings, FiGrid, FiBriefcase, FiAward, FiFileText, FiMessageSquare  } from "react-icons/fi";
import { IoBusinessOutline, IoDocumentTextOutline } from "react-icons/io5";
import { AiOutlineAppstore, AiOutlineStar, AiOutlineHeart } from "react-icons/ai";
import { GiFactory } from "react-icons/gi";
import { TbCertificate, TbTools } from "react-icons/tb";

import LogoutModal from "./LogoutModal";

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((s) => s.auth.user);
  const role = user?.userid?.role;

  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [openMenus, setOpenMenus] = useState({});

  const BASE = `/${role}/`;

  useEffect(() => {
    if (!location.pathname.startsWith(BASE)) {
      navigate(BASE, { replace: true });
      setActiveSection("dashboard");
    }
  }, []);

  useEffect(() => {
    const path = location.pathname.replace(BASE, "").split("/")[0];
    setActiveSection(path || "dashboard");
  }, [location.pathname]);

  const handleNavigate = (section) => {
    setActiveSection(section);
    navigate(section === "dashboard" ? BASE : `${BASE}${section}`);
    onClose?.();
  };

  const toggleMenu = (key) => {
    setOpenMenus((prev) => ({
      [key]: !prev[key]  // Closes all others, toggles current
    }));
  };

  // ── Menu Structure ──────────────────────────────────────
  const menus = [
    {
      label: "Dashboard",
      key: "dashboard",
      icon: <MdDashboard size={20} />,
    },
    {
      label: "Landing Page",
      key: "landing-page",
      icon: <HiOutlineHome size={20} />,
      children: [
        { label: "Banner Slider", key: "banner-slider", icon: <BiSlider size={16} /> },
        { label: "Group Companies", key: "group-companies", icon: <BsBuildings size={16} /> },
        { label: "Our Strength", key: "our-strength", icon: <FiAward size={16} /> },
        { label: "Our Products", key: "landing-products", icon: <FiGrid size={16} /> },
        { label: "Our Clients", key: "our-clients", icon: <FiUsers size={16} /> },
        { label: "Our Culture", key: "our-culture", icon: <AiOutlineHeart size={16} /> },
        { label: "CSR Section", key: "csr-section", icon: <BsPeople size={16} /> },
        { label: "Testimonials", key: "testimonials", icon: <AiOutlineStar size={16} /> },
        { label: "Media", key: "media", icon: <BiImages size={16} /> },
      ],
    },
    {
      label: "About Page",
      key: "about-page",
      icon: <IoBusinessOutline size={20} />,
      children: [
        { label: "Our Story", key: "our-story", icon: <FiFileText size={16} /> },
        { label: "Leadership Team", key: "leadership", icon: <RiTeamLine size={16} /> },
        { label: "Events", key: "events", icon: <FiAward size={16} /> },
        { label: "CSR Page", key: "csr", icon: <AiOutlineStar size={16} /> },
        { label: "Achievements", key: "achievement", icon: <TbCertificate size={16} /> },
      ],
    },
    {
      label: "Our Core Page",
      key: "our-core-page",
      icon: <GiFactory size={20} />,
      // children: [
      //   { label: "Capabilities", key: "capabilities", icon: <TbTools size={16} /> },
      //   { label: "Infrastructure", key: "infrastructure", icon: <BsBuildings size={16} /> },
      //   { label: "Quality", key: "quality", icon: <TbCertificate size={16} /> },
      //   { label: "R&D", key: "research-development", icon: <AiOutlineAppstore size={16} /> },
      // ],
    },
    {
      label: "Products Page",
      key: "products-page",
      icon: <RiProductHuntLine size={20} />,
      children: [
        {
          label: "Commercial Vehicles",
          key: "commercial-vehicles",
          path: "/admin/products/commercial"
        },
        {
          label: "Passenger Vehicles",
          key: "passenger-vehicles",
          path: "/admin/products/passenger"
        },
      ],
    },
    {
      label: "Careers Page",
      key: "careers",
      icon: <FiBriefcase size={20} />,
    },
    {
      label: "Contact-Us page",
      key: "contact-us",
      icon: <FiMessageSquare  size={20} />,
    },
    {
      label: "Settings",
      key: "settings",
      icon: <FiSettings size={20} />,
    },
  ];

  // ── Styles ───────────────────────────────────────────────
  const sidebarBg = "bg-[#0f172a]";
  const activeClass = "bg-pink-600 text-white shadow-lg shadow-pink-900/40";
  const inactiveClass = "text-slate-400 hover:bg-slate-800 hover:text-white";
  const parentClass = "text-slate-300 hover:bg-slate-800 hover:text-white";

  const MenuContent = () => (
    <div className="flex flex-col justify-between h-full">

      {/* Navigation */}
      <nav className="flex-1 flex flex-col mt-3 space-y-1 px-3 pb-4 overflow-y-auto [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: "none" }}>
        {menus.map((item) => {
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = openMenus[item.key];

          if (!hasChildren) {
            return (
              <button
                key={item.key}
                onClick={() => handleNavigate(item.key)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                                    ${activeSection === item.key ? activeClass : inactiveClass}`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          }

          return (
            <div key={item.key}>
              {/* Parent button */}
              <button
                onClick={() => toggleMenu(item.key)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${parentClass}`}
              >
                <div className="flex items-center gap-3">
                  <span className="shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                <span className="shrink-0 text-slate-500">
                  {isExpanded ? <MdExpandLess size={18} /> : <MdExpandMore size={18} />}
                </span>
              </button>

              {/* Nested children */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="ml-4 mt-1 mb-1 pl-3 border-l border-slate-700 flex flex-col space-y-1">
                      {item.children.map((child) => (
                        <button
                          key={child.key}
                          onClick={() => handleNavigate(child.key)}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all
                                                        ${activeSection === child.key ? activeClass : inactiveClass}`}
                        >
                          <span className="shrink-0">{child.icon}</span>
                          <span>{child.label}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-6 pt-2 border-t border-slate-800">
        <button
          onClick={() => setIsLogoutOpen(true)}
          className="flex items-center justify-center gap-2 w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 py-2.5 rounded-xl text-sm font-medium transition"
        >
          <FaSignOutAlt size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* ── DESKTOP ── */}
      <div
        className={`hidden md:flex flex-col w-60 fixed left-0 top-14 h-[calc(100vh-3.5rem)] ${sidebarBg} border-r border-slate-800 shadow-xl z-30`}
      >
        <MenuContent />
      </div>

      {/* ── MOBILE DRAWER ── */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
              onClick={onClose}
            />

            <motion.div
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25, ease: "easeInOut" }}
              className={`fixed top-0 left-0 w-64 h-screen ${sidebarBg} border-r border-slate-800 shadow-2xl z-50 md:hidden flex flex-col`}
            >
              <MenuContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {isLogoutOpen && <LogoutModal onClose={() => setIsLogoutOpen(false)} />}
    </>
  );
}