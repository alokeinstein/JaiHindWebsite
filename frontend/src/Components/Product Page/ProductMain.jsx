import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../Header";
import Footer from "../Footer";
import CommercialVehicles from "./CommercialPage";
import PassengerVehicles from "./PassengerPage";
import HomeAppliances from "./HomePage";
import AgroVehicles from "./AgroPage"

export default function ProductMain() {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeSection, setActiveSection] = useState("commercial");

    // Sync active section with URL
    useEffect(() => {
        const section = location.pathname.split("/").pop().toLowerCase();

        if (section && section !== "our-products") {
            setActiveSection(section);
        } else {
            // Default redirect to Our Story
            setActiveSection("our-products");
            navigate("/our-products/commercial-vehicles", { replace: true });
        }
    }, [location.pathname, navigate]);

    useEffect(() => {
        document.title = "Our Products | Jai Hind Auto Indsutries"
    })

    const sections = [
        { id: "commercial-vehicles", label: "Commercial Vehicles" },
        { id: "passenger-vehicles", label: "Passenger Vehicles" },
        // { id: "agro-vehicles", label: "Agro Vehicles" },
        // { id: "home-appliances", label: "Home Appliances" },
    ];

    const handleSectionClick = (id) => {
        setActiveSection(id);
        navigate(`/our-products/${id}`);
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
                    Our Products
                </motion.h1>

                {/* Tabs Menu */}
                <motion.ul
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-wrap gap-6 text-base font-medium border-b-2 border-gray-800 pb-4"
                >
                    {sections.map((item) => (
                        <li
                            key={item.id}

                            className={`cursor-pointer transition-all duration-300 ${activeSection === item.id
                                    ? "text-pink-700 font-bold border-blue-900"
                                    : "text-gray-800 hover:text-blue-800"
                                }`}
                        >
                            <button aria-current={activeSection===item.id?"page":undefined} onClick={() => handleSectionClick(item.id)}>{item.label}</button>
                        </li>
                    ))}
                </motion.ul>

                {/* Dynamic Section Content */}
                <div>
                    {activeSection === "commercial-vehicles" && <CommercialVehicles />}
                    {activeSection === "passenger-vehicles" && <PassengerVehicles />}
                    {/* {activeSection === "agro-vehicles" && <AgroVehicles />}
                    {activeSection === "home-appliances" && <HomeAppliances />} */}
                </div>
            </section>

            <Footer />
        </div>
    );
}
