import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HiArrowRight } from "react-icons/hi";
import { useNavigate } from "react-router-dom";

import { fetchCachedContent, getCachedContent } from "../../Utility/contentCache";
const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    content: {
        title: "Corporate Social Responsibility",
        companyName: "Jai Hind Auto Tech",
        description: "At Jai Hind Auto Tech, we believe that true progress goes beyond business success — it lies in creating a meaningful impact on communities, promoting sustainable development, and empowering lives through education, health, and environmental care.",
        buttonText: "Explore More",
        buttonLink: "/about-us/csr",
        workAreasTitle: "Core Work Areas",
    },
    workAreas: [
        "Education & Livelihood Promotion",
        "Community Infrastructure",
        "Empowerment of Persons with Disabilities",
        "Health and Wellbeing",
        "Environment Protection",
    ],
    images: [
        "https://ik.imagekit.io/jaihind/CSR/fjy0vpyoqu83o5nt4gar.webp?updatedAt=1771221466360",
        "https://ik.imagekit.io/jaihind/CSR/i4oyqekjsguekusx4jsq.webp?updatedAt=1771221448769",
        "https://ik.imagekit.io/jaihind/CSR/pn46qs1ssqddmgixfonw.webp?updatedAt=1771221425904",
    ],
};

export default function CSRSection() {
    const apiUrl = `${BASE_URL}/api/v1/content/csr/public`;
    const cachedInit = getCachedContent(apiUrl)?.data;

    // Data states
    const [content, setContent] = useState(() => cachedInit?.content ? {
        title: cachedInit.content.title || FALLBACK_DATA.content.title,
        companyName: cachedInit.content.companyName || FALLBACK_DATA.content.companyName,
        description: cachedInit.content.description || FALLBACK_DATA.content.description,
        buttonText: cachedInit.content.buttonText || FALLBACK_DATA.content.buttonText,
        buttonLink: cachedInit.content.buttonLink || FALLBACK_DATA.content.buttonLink,
        workAreasTitle: cachedInit.content.workAreasTitle || FALLBACK_DATA.content.workAreasTitle,
    } : FALLBACK_DATA.content);
    const [workAreas, setWorkAreas] = useState(() => cachedInit?.workAreas?.length > 0 ? cachedInit.workAreas : FALLBACK_DATA.workAreas);
    const [images, setImages] = useState(() => cachedInit?.images?.length > 0 ? cachedInit.images : FALLBACK_DATA.images);
    const [loading, setLoading] = useState(() => !cachedInit);

    const Navigate = useNavigate();

    // Fetch data from API (cached across route changes)
    useEffect(() => {
        let active = true;
        fetchCachedContent(apiUrl).then((data) => {
            if (!active) return;
            if (data) {
                if (data.content) {
                    setContent({
                        title: data.content.title || FALLBACK_DATA.content.title,
                        companyName: data.content.companyName || FALLBACK_DATA.content.companyName,
                        description: data.content.description || FALLBACK_DATA.content.description,
                        buttonText: data.content.buttonText || FALLBACK_DATA.content.buttonText,
                        buttonLink: data.content.buttonLink || FALLBACK_DATA.content.buttonLink,
                        workAreasTitle: data.content.workAreasTitle || FALLBACK_DATA.content.workAreasTitle,
                    });
                }
                if (data.workAreas?.length > 0) setWorkAreas(data.workAreas);
                if (data.images?.length > 0) setImages(data.images);
            }
            setLoading(false);
        });
        return () => { active = false; };
    }, [apiUrl]);

    // Loading state
    if (loading) {
        return (
            <section className="relative min-h-screen bg-white/50 py-20 px-6 overflow-hidden flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </section>
        );
    }

    return (
        <section className="relative community overflow-hidden">
            <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-start">

                {/* LEFT SIDE */}
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="space-y-6"
                >
                    <h2 className="text-3xl md:text-4xl font-bold text-blue-950">
                        {content.title}
                    </h2>

                    <p className="text-gray-700 leading-relaxed text-lg max-w-2xl">
                        At <span className="font-semibold text-pink-700">{content.companyName}</span>,
                        {" "}{content.description.replace(`At ${content.companyName}, `, "").replace(`At Jai Hind Auto Tech, `, "")}
                    </p>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center bg-pink-700 text-white px-6 py-3 rounded-lg shadow-md hover:bg-pink-600 transition-all font-semibold"
                        onClick={() => (Navigate(content.buttonLink))}
                    >
                        {content.buttonText} <HiArrowRight className="ml-2 text-xl" />
                    </motion.button>
                </motion.div>

                {/* RIGHT SIDE */}
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="backdrop-blur-lg rounded-2xl pl-2 md:pl-20"
                >
                    <h3 className="text-3xl font-bold text-gray-900 mb-6">
                        {content.workAreasTitle}
                    </h3>

                    <ul className="divide-y-2 divide-gray-400 text-gray-800 text-base space-y-2">
                        {workAreas.map((area, i) => (
                            <motion.li
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="py-2 hover:text-pink-700 transition-colors cursor-pointer"
                            >
                                {area}
                            </motion.li>
                        ))}
                    </ul>
                </motion.div>
            </div>

            {/* IMAGE STRIP BELOW */}
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="mt-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-7xl mx-auto"
            >
                {images.map((src, i) => (
                    <motion.div
                        key={i}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.5 }}
                        className="overflow-hidden rounded-2xl shadow-lg"
                    >
                        <img loading="lazy"
                            src={src}
                            alt={`CSR ${i + 1}`}
                            className="w-full h-[20rem] sm:h-[20rem] object-cover transform transition-transform duration-700"
                            onError={(e) => {
                                if (FALLBACK_DATA.images[i]) {
                                    e.target.src = FALLBACK_DATA.images[i];
                                }
                            }}
                        />
                    </motion.div>
                ))}
            </motion.div>
        </section>
    );
}