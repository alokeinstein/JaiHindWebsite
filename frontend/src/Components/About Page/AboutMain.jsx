import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import OurStory from "./OurStory";
import Leadership from "./Leadership";
import EventsPage from "./EventsPage";
import CSRPage from "./CSR"
import Achievements from "./Achievement";

export default function AboutMain() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState("our-story");

  // Sync active section with URL
  useEffect(() => {
    const section = location.pathname.split("/").pop().toLowerCase();

    if (section && section !== "about-us") {
      setActiveSection(section);
    } else {
      // Default redirect to Our Story
      setActiveSection("our-story");
      navigate("/about-us/our-story", { replace: true });
    }
  }, [location.pathname, navigate]);

  const sections = [
    { id: "our-story", label: "Our Story" },
    { id: "management-and-leadership", label: "Management & Leadership" },
    { id: "events", label: "Events" },
    { id: "csr", label: "CSR" },
    { id: "awards-and-achievements", label: "Awards and Achievements" },
  ];

  const handleSectionClick = (id) => {
    setActiveSection(id);
    navigate(`/about-us/${id}`);
  };

  return (
    <div >
      <Header />

      {/* Main Section */}
      <section className="chapter min-h-screen">
        {/* Page Heading */}
        <motion.h1
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl md:text-4xl font-bold text-slate-900 mb-8"
        >
          Who we are
        </motion.h1>

        {/* Tabs Menu */}
        <motion.ul
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap sm:flex-wrap gap-3 sm:gap-6 text-sm sm:text-base font-medium border-b-2 border-gray-300 pb-3 sm:pb-1 overflow-x-auto scrollbar-hide whitespace-nowrap"
        >
          {sections.map((item) => (
            <li
              key={item.id}

              className={`cursor-pointer px-2 sm:px-1 py-1 transition-all duration-300 flex-shrink-0 ${activeSection === item.id
                  ? "text-pink-700 font-bold "
                  : "text-gray-800 hover:text-blue-800"
                }`}
            >
              <button aria-current={activeSection===item.id?"page":undefined} onClick={() => handleSectionClick(item.id)}>{item.label}</button>
            </li>
          ))}
        </motion.ul>

        {/* Dynamic Section Content */}
        <div className="py-12">
          {activeSection === "our-story" && <OurStory />}
          {activeSection === "management-and-leadership" && <Leadership />}
          {activeSection === "events" && <EventsPage />}
          {activeSection === "awards-and-achievements" && <Achievements />}
          {activeSection === "csr" && <CSRPage />}
        </div>
      </section>

      <Footer />
    </div>
  );
}
