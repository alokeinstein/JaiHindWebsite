import React from "react";
import { useNavigate } from "react-router-dom";
import { AiOutlineMail, AiOutlinePhone, AiOutlineEnvironment } from "react-icons/ai";
import { FaWhatsapp, FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";

export default function Footer() {
    const navigate = useNavigate();

    const handleNavigate = (path) => {
        navigate(path);
    };

    return (
        <footer className="relative py-12 px-8 md:px-24 text-gray-100 overflow-hidden">
           
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/80 to-black -z-10" />

            <div className="container mx-auto flex flex-col md:flex-row justify-between items-start md:items-center space-y-8 md:space-y-0">
                {/* Left: Logo & Info */}
                <div className="flex flex-col items-start space-y-4">
                    {/* Logo */}
                    <img
                        src="https://ik.imagekit.io/jaihind/Logo/rheer4ccljqr6acywuoc.webp"
                        alt="Jaihind Autotech Logo"
                        className="h-20 ml-8 cursor-pointer"
                        onClick={() => handleNavigate("/")}
                    />

                    {/* Download Button */}
                    <button
                        onClick={() => window.open("https://docs.google.com/presentation/d/1w3Bfg693jhp9uFiv__O7lIc_tAZU1DRO6GBjlyVakmU/edit?usp=sharing", "_blank")}
                        className="border border-slate-200 text-slate-100 px-5 py-2 rounded-full text-sm font-semibold hover:bg-pink-700 transition-all duration-300"
                    >
                        Download Company Profile
                    </button>

                    {/* Copyright */}
                    <span className="text-sm md:text-base text-gray-100">
                        Copyright © 2026 Jaihind Autotech Industries. All Rights Reserved.
                    </span>
                </div>

                {/* Right: Products & Contact */}
                <div className="flex flex-col md:flex-row md:space-x-16 space-y-6 md:space-y-0 text-gray-100">
                    {/* Products */}
                    <div>
                        <h6 className="mb-2 text-lg font-semibold text-gray-200">Our Company</h6>
                        <ul className="space-y-2">
                            {[
                                ["Home", "/"],
                                ["About Us", "/about-us/our-story"],
                                ["Our Products", "/our-products"],
                                ["Our Core", "/our-core"],
                                ["Careers", "/careers"],
                            ].map(([label, path]) => (
                                <li
                                    key={label}
                                    className="hover:text-pink-700 cursor-pointer"
                                    onClick={() => handleNavigate(path)}
                                >
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h5 className="mb-2 text-lg font-semibold text-gray-200">Contact</h5>

                        <p className="flex items-start gap-2 hover:text-indigo-300 cursor-pointer">
                            <AiOutlineEnvironment size={24} className="text-pink-700 mt-1" />
                            <span>Pantnagar: Plot No. 24C, Sector 11, Tata Vendor Park IIE Sidcul, Pantnagar<br /> Udham Singh Nagar, Uttarakhand 263153</span>
                        </p>
                        <p className="flex items-start gap-2 hover:text-indigo-300 cursor-pointer">
                            <AiOutlineEnvironment size={24} className="text-pink-700 mt-1" />
                            <span>Pune: Gat. No. 1181, Near Philips, Post- Vasuli, Pune, Maharashtra 410501</span>
                        </p>

                        <p className="flex items-center gap-2 mt-2">
                            <AiOutlineMail size={22} className="text-pink-700" />
                            <span
                                className="hover:text-indigo-300 cursor-pointer"
                                onClick={() => (window.location = "mailto:info@jaihindautotech.com")}
                            >
                                info@jaihindautotech.com
                            </span>
                        </p>

                        <p className="flex items-center gap-2 mt-1">
                            <AiOutlinePhone size={24} className="text-pink-700" />
                            <span
                                className="hover:text-indigo-300 cursor-pointer"
                                onClick={() => (window.location = "tel:+917055214134")}
                            >
                                +91-7055214134
                            </span>
                        </p>

                        {/* Social Icons */}
                        <div className="flex gap-5 mt-4">
                            <FaFacebookF
                                className="text-gray-300 hover:text-indigo-400 cursor-pointer transition-transform duration-300 hover:scale-110"
                                onClick={() => window.open("https://www.facebook.com/profile.php?id=61586400037091", "_blank")}
                                size={20}
                            />
                            <FaInstagram
                                className="text-gray-300 hover:text-pink-400 cursor-pointer transition-transform duration-300 hover:scale-110"
                                onClick={() => window.open("https://www.instagram.com/jai_hind_autotech", "_blank")}
                                size={20}
                            />
                            <FaYoutube
                                className="text-gray-300 hover:text-red-600 cursor-pointer transition-transform duration-300 hover:scale-110"
                                onClick={() => window.open("https://www.youtube.com/@JaiHindAutoTechIndustries", "_blank")}
                                size={22}
                            />
                            <FaLinkedinIn
                                className="text-gray-300 hover:text-blue-400 cursor-pointer transition-transform duration-300 hover:scale-110"
                                onClick={() => window.open("https://www.linkedin.com/company/m-s-jai-hind-auto-tech-industries/", "_blank")}
                                size={20}
                            />
                            <FaWhatsapp
                                className="text-green-400 hover:text-green-500 cursor-pointer ml-2"
                                onClick={() => window.open("https://wa.me/917055214134", "_blank")}
                                size={20}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
