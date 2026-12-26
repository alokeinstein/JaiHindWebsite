import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HiArrowRight } from "react-icons/hi";
import { useNavigate } from "react-router-dom";

import { fetchCachedContent, getCachedContent } from "../../Utility/contentCache";
const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    title: "Our Culture & People",
    companyName: "Jai Hind Auto Tech",
    mainParagraph: "At Jai Hind Auto Tech, our culture is built on collaboration, integrity, and innovation. We take pride in fostering a workplace where every individual is encouraged to learn, contribute, and grow — together shaping a future of excellence and sustainability.",
    secondaryParagraph: "The employees grow, we grow. Jai Hind Auto Tech empowers its people with the tools, resources, and support they need to excel in their roles — keeping the passion and purpose alive every single day.",
    buttonText: "Explore Opportunities",
    buttonLink: "/careers",
    image: "https://ik.imagekit.io/jaihind/lurm6nypomahlcjgv5jq.webp?updatedAt=1771219816355",
};

export default function OurCulture() {
    const apiUrl = `${BASE_URL}/api/v1/content/our-culture/public`;
    const cachedInit = getCachedContent(apiUrl)?.data;

    // Data state
    const [data, setData] = useState(() => cachedInit ? {
        title: cachedInit.title || FALLBACK_DATA.title,
        companyName: cachedInit.companyName || FALLBACK_DATA.companyName,
        mainParagraph: cachedInit.mainParagraph || FALLBACK_DATA.mainParagraph,
        secondaryParagraph: cachedInit.secondaryParagraph || FALLBACK_DATA.secondaryParagraph,
        buttonText: cachedInit.buttonText || FALLBACK_DATA.buttonText,
        buttonLink: cachedInit.buttonLink || FALLBACK_DATA.buttonLink,
        image: cachedInit.image || FALLBACK_DATA.image,
    } : FALLBACK_DATA);
    const [loading, setLoading] = useState(() => !cachedInit);

    const Navigate = useNavigate();

    // Fetch data from API (cached across route changes)
    useEffect(() => {
        let active = true;
        fetchCachedContent(apiUrl).then((resData) => {
            if (!active) return;
            if (resData) {
                setData({
                    title: resData.title || FALLBACK_DATA.title,
                    companyName: resData.companyName || FALLBACK_DATA.companyName,
                    mainParagraph: resData.mainParagraph || FALLBACK_DATA.mainParagraph,
                    secondaryParagraph: resData.secondaryParagraph || FALLBACK_DATA.secondaryParagraph,
                    buttonText: resData.buttonText || FALLBACK_DATA.buttonText,
                    buttonLink: resData.buttonLink || FALLBACK_DATA.buttonLink,
                    image: resData.image || FALLBACK_DATA.image,
                });
            }
            setLoading(false);
        });
        return () => { active = false; };
    }, [apiUrl]);

    // Loading state
    if (loading) {
        return (
            <section className="relative flex flex-col lg:flex-row bg-gray-100 overflow-hidden items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </section>
        );
    }

    return (
        <section className="relative flex flex-col lg:flex-row bg-gray-100 overflow-hidden">
            {/* LEFT SIDE IMAGE */}
            <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 1 }}
                className="lg:w-1/2 flex items-center overflow-hidden"
            >
                <img
                    src={data.image}
                    alt="Our Culture"
                    className="w-full h-auto object-contain"
                    onError={(e) => {
                        e.target.src = FALLBACK_DATA.image;
                    }}
                />
            </motion.div>

            {/* RIGHT SIDE CONTENT */}
            <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 1 }}
                className="lg:w-1/2 w-full flex flex-col justify-center px-8 md:px-16 py-12"
            >
                <div className="max-w-lg mx-auto text-justify md:text-left space-y-6">
                    <h2 className="text-2xl md:text-4xl font-bold text-slate-800">
                        {data.title}
                    </h2>

                    <p className="text-gray-700 text-xl leading-relaxed">
                        At <span className="font-semibold text-pink-700">{data.companyName}</span>,
                        {" "}{data.mainParagraph.replace(`At ${data.companyName}, `, "").replace(`At Jai Hind Auto Tech, `, "")}
                    </p>

                    <p className="text-gray-700 text-base leading-relaxed">
                        {data.secondaryParagraph}
                    </p>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center bg-pink-700 text-white px-6 py-3 rounded-lg shadow-md hover:bg-pink-600 transition-all font-semibold mt-4"
                        onClick={() => (Navigate(data.buttonLink))}
                    >
                        {data.buttonText} <HiArrowRight className="ml-2 text-xl" />
                    </motion.button>
                </div>
            </motion.div>
        </section>
    );
}