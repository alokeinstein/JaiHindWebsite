import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { IoIosArrowDown, IoMdClose } from "react-icons/io";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import ContactForm from "./ContactForm";

const Header = () => {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [activeMenu, setActiveMenu] = useState(null);
    const [activeSubMenu, setActiveSubMenu] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [activeMobileMenu, setActiveMobileMenu] = useState(null);
    const [activeMobileSubMenu, setActiveMobileSubMenu] = useState(null);
    const [hoverTimeout, setHoverTimeout] = useState(null);
    const [contactOpen, setContactOpen] = useState(false);

    useEffect(() => {
        let lastCall = 0;
        const handleScroll = () => {
            const now = Date.now();
            if (now - lastCall < 100) return;
            lastCall = now;
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);


    const navItems = [
        { label: "HOME", path: "/" },

        { label: "ABOUT US", path: "/about-us/our-story" },

        { label: "OUR PRODUCTS", path: "/our-products" },

        { label: "OUR CORE", path: "/our-core" },

        { label: "CAREERS", path: "/careers" },

        { label: "CONTACT US", onClick: () => setContactOpen(true) },
    ];

    const handleNavigation = (path) => {
        navigate(path);
        setMobileOpen(false);
        setActiveMenu(null);
        setActiveSubMenu(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleMouseEnter = (label) => {
        if (hoverTimeout) clearTimeout(hoverTimeout);
        setActiveMenu(label);
    };

    const handleMouseLeave = () => {
        const timeout = setTimeout(() => setActiveMenu(null), 250);
        setHoverTimeout(timeout);
    };

    return (
        // <header
        //     className={`fixed top-0 left-0 w-full z-[100] transition-all duration-300 backdrop-blur-sm ${scrolled
        //         ? "bg-white text-black opacity-200"
        //         : "bg-transparent text-black backdrop-blur-lg opacity-200"
        //         }`}
        // >

        <header
            className={`fixed top-0 left-0 w-full z-[100] transition-all duration-300 backdrop-blur-sm ${scrolled
                ? "bg-white text-black opacity-200"
                : "bg-white text-black opacity-200"
                }`}
        >

            <nav className="flex items-center justify-between md:justify-end px-4 md:px-12 md:mr-6 gap-32 py-2 h-20 relative">

                {/* Left: Logo */}
                <div
                    onClick={() => handleNavigation("/")}
                    className="absolute sm:left-20 sm:right-auto left-8 cursor-pointer flex items-center h-35"
                >
                    <img
                        src="https://ik.imagekit.io/jaihind/Logo/rheer4ccljqr6acywuoc.webp"
                        alt="Jai Hind Auto Tech Logo"
                        className="w-20 sm:w-32 h-full object-fill pl-2 sm:p-7 "
                    />
                </div>

                {/* Center: Nav Links */}
                <div className="hidden md:flex items-center space-x-10 text-black-50 text-base">
                    {navItems.map((item, index) => (
                        <motion.div
                            key={index}
                            className="relative cursor-pointer group flex items-center h-full"
                            onMouseEnter={() => handleMouseEnter(item.label)}
                            onMouseLeave={handleMouseLeave}
                        >
                            <div
                                className="flex items-center hover:scale-x-110 gap-2"
                                onClick={() => {
                                    if (item.onClick) item.onClick();
                                    else if (!item.submenu && item.path) handleNavigation(item.path);
                                }}
                            >
                                <span className="relative">
                                    {item.label}
                                    <motion.div
                                        className="absolute left-0 bottom-0 h-[3px] bg-pink-700"
                                        initial={{ width: 0 }}
                                        animate={{ width: activeMenu === item.label ? "100%" : 0 }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </span>
                                {item.submenu && (
                                    <IoIosArrowDown
                                        className={`text-sm transition-transform hover:scale-110 duration-300 ${activeMenu === item.label ? "rotate-180" : ""
                                            }`}
                                    />
                                )}
                            </div>

                            {/* Dropdown Menu */}
                            {item.submenu && activeMenu === item.label && (
                                <div className="absolute top-full left-0 mt-3 bg-white text-gray-700 shadow-lg rounded-md w-56 py-2 z-50">
                                    {item.submenu.map((sub, i) => (
                                        <div
                                            key={i}
                                            className="relative group/submenu"
                                            onMouseEnter={() => setActiveSubMenu(sub.label)}
                                            onMouseLeave={() => setActiveSubMenu(null)}
                                        >
                                            <div
                                                onClick={() => !sub.submenu && handleNavigation(sub.path)}
                                                className="px-4 py-2 text-sm hover:bg-blue-50 hover:text-blue-600 flex justify-between items-center transition"
                                            >
                                                {sub.label}
                                                {sub.submenu && (
                                                    <IoIosArrowDown
                                                        className={`text-xs transition-transform duration-300 ${activeSubMenu === sub.label ? "rotate-180" : ""
                                                            }`}
                                                    />
                                                )}
                                            </div>

                                            {/* Nested submenu */}
                                            {sub.submenu && activeSubMenu === sub.label && (
                                                <div className="absolute left-full top-0 mt-1 bg-white shadow-md rounded-md w-48 py-2">
                                                    {sub.submenu.map((nested, j) => (
                                                        <div
                                                            key={j}
                                                            onClick={() => handleNavigation(nested.path)}
                                                            className="px-4 py-2 text-sm hover:bg-blue-50 hover:text-blue-600 transition"
                                                        >
                                                            {nested.label}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>

                {/* Right: Login Button (Hidden on Mobile) */}
                <div className="hidden md:block">
                    <button
                        onClick={() => window.open("/login", "_blank")}
                        className="bg-pink-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-pink-700 transition-all duration-300 hover:shadow-lg"
                    >
                        Login
                    </button>
                </div>

                {/* Mobile Menu Toggle */}
                <div className="md:hidden absolute right-8 text-black top-1/2 transform -translate-y-1/2">
                    <button onClick={() => setMobileOpen(!mobileOpen)}>
                        {mobileOpen ? <IoMdClose size={34} /> : <HiOutlineMenuAlt3 size={34} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "tween", duration: 0.3 }}
                        className="md:hidden bg-black/80 backdrop-blur-lg text-white w-full absolute top-full left-0 z-40"
                    >
                        {navItems.map((item, idx) => (
                            <div key={idx} className="border-b border-gray-700">
                                <div
                                    onClick={() => {
                                        if (item.onClick) {
                                            item.onClick();
                                            setMobileOpen(false);
                                        } else if (item.submenu) {
                                            setActiveMobileMenu(
                                                activeMobileMenu === item.label ? null : item.label
                                            );
                                        } else if (item.path) {
                                            handleNavigation(item.path);
                                        }
                                    }}
                                    className="flex justify-between items-center px-6 py-3 text-lg font-semibold cursor-pointer"
                                >
                                    {item.label}
                                    {item.submenu && (
                                        <IoIosArrowDown
                                            className={`transition-transform duration-300 ${activeMobileMenu === item.label ? "rotate-180" : ""
                                                }`}
                                        />
                                    )}
                                </div>

                                {/* Mobile submenu */}
                                <AnimatePresence>
                                    {item.submenu && activeMobileMenu === item.label && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="pl-6 bg-black/70"
                                        >
                                            {item.submenu.map((sub, i) => (
                                                <div key={i}>
                                                    <div
                                                        onClick={() =>
                                                            sub.submenu
                                                                ? setActiveMobileSubMenu(
                                                                    activeMobileSubMenu === sub.label
                                                                        ? null
                                                                        : sub.label
                                                                )
                                                                : handleNavigation(sub.path)
                                                        }
                                                        className="flex justify-between items-center px-4 py-2 text-sm font-normal cursor-pointer hover:text-blue-400"
                                                    >
                                                        {sub.label}
                                                        {sub.submenu && (
                                                            <IoIosArrowDown
                                                                className={`transition-transform duration-300 ${activeMobileSubMenu === sub.label
                                                                    ? "rotate-180"
                                                                    : ""
                                                                    }`}
                                                            />
                                                        )}
                                                    </div>

                                                    {/* Nested submenu */}
                                                    <AnimatePresence>
                                                        {sub.submenu && activeMobileSubMenu === sub.label && (
                                                            <motion.div
                                                                initial={{ height: 0, opacity: 0 }}
                                                                animate={{ height: "auto", opacity: 1 }}
                                                                exit={{ height: 0, opacity: 0 }}
                                                                transition={{ duration: 0.3 }}
                                                                className="pl-6 bg-black/60"
                                                            >
                                                                {sub.submenu.map((nested, j) => (
                                                                    <div
                                                                        key={j}
                                                                        onClick={() => handleNavigation(nested.path)}
                                                                        className="py-2 text-sm cursor-pointer hover:text-blue-400"
                                                                    >
                                                                        {nested.label}
                                                                    </div>
                                                                ))}
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Contact Modal */}
            <ContactForm isOpen={contactOpen} onClose={() => setContactOpen(false)} />
        </header>
    );
};

export default Header;
