import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { fetchCachedContent, getCachedContent } from "../../Utility/contentCache";
const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        title: "News & Media Coverage",
        subtitle: "A glimpse of our presence in media — celebrating innovation, sustainability, and growth.",
    },
    entries: [
        {
            id: 1,
            month: "Febraury 2026",
            images: [
                "https://ik.imagekit.io/jaihind/News/Feb%201.webp",
                "https://ik.imagekit.io/jaihind/News/Feb%202.webp",
            ],
            description:
                "February 2026 highlights — celebrating Women Health Awareness with a dedicated initiative for our female workforce, successful completion of the IATF audit, and a heartfelt birthday celebration honoring our employees.",
        },
        {
            id: 2,
            month: "January 2026",
            images: [
                "https://ik.imagekit.io/jaihind/News/rzm533om9henhof5gfqv.webp",
                "https://ik.imagekit.io/jaihind/News/htiftvxnj1dcdcnsrdsu.webp",
            ],
            description:
                "A dynamic beginning to 2026—key highlights from our New Year innovation summit focused on leadership vision, strategic alignment, and accelerating impact across the organization.",
        },
        {
            id: 3,
            month: "DECEMBER 2025",
            images: [
                "https://ik.imagekit.io/jaihind/News/m5txjwu4h3awtshg0jpj.jpg",
                "https://ik.imagekit.io/jaihind/News/jb5x91deu57cwubn5zkb.jpg",
            ],
            description:
                "Highlights from our year-end innovation summit, showcasing executive insights, strategic milestones, and initiatives focused on strengthening organizational capabilities.",
        },
        {
            id: 4,
            month: "November 2025",
            images: [
                "https://ik.imagekit.io/jaihind/News/uurzdyhmqonwwgmtpek3.jpg",
                "https://ik.imagekit.io/jaihind/News/cniinwkyo4ggd2ddnb4r.jpg",
            ],
            description:
                "Media coverage featuring leadership-driven discussions on workforce development, collaborative learning, and employee skill enhancement programs.",
        },
        {
            id: 5,
            month: "October 2025",
            images: [
                "https://ik.imagekit.io/jaihind/News/clya21prclkxh3drjzjf.jpg",
                "https://ik.imagekit.io/jaihind/News/tlpvyoaz9lzlmgyhcuia.jpg",
            ],
            description:
                "Snapshots from key corporate engagements focusing on innovation culture, internal training initiatives, and building future-ready teams.",
        },
        {
            id: 6,
            month: "September 2025",
            images: [
                "https://ik.imagekit.io/jaihind/News/cstmpxvulpzo3a84ecqj.jpg",
                "https://ik.imagekit.io/jaihind/News/iis5wdjcmcrxzgpza5xf.jpg",
            ],
            description:
                "Highlighted for our Award-winning quality initiatives and community outreach programs.",
        },
        {
            id: 7,
            month: "June 2025",
            images: [
                "https://ik.imagekit.io/jaihind/News/ujknkdikrponnkzkzqmp.webp",
                "https://ik.imagekit.io/jaihind/News/fvahkcnb1kyxz8n2as5v.webp",
            ],
            description:
                "Highlighted for our environmental commitment through plantation drives and energy-efficient initiatives.",
        },
        {
            id: 8,
            month: "May 2025",
            images: [
                "https://ik.imagekit.io/jaihind/News/vlo0nl9grtvxxa1ypwwu.webp",
                "https://ik.imagekit.io/jaihind/News/ktkfinjakaqfxeq3ucrr.webp",
            ],
            description:
                "Coverage of our innovation summit and leadership contributions to sustainable automotive design.",
        },
        {
            id: 9,
            month: "April 2025",
            images: [
                "https://ik.imagekit.io/jaihind/News/gh99dldlapq9pytbobwj.webp",
                "https://ik.imagekit.io/jaihind/News/hlc4kqetr9iwfnerd7dh.webp",
            ],
            description:
                "Featured for our participation in local CSR drives and community development initiatives.",
        },
        {
            id: 10,
            month: "March 2025",
            images: [
                "https://ik.imagekit.io/jaihind/News/hlc4kqetr9iwfnerd7dh.webp",
                "https://ik.imagekit.io/jaihind/News/vxvjxf7bnhbu4ohf4d0a.webp",
            ],
            description:
                "Recognition for our sustainable manufacturing practices and excellence in automotive innovation.",
        },
    ],
};

export default function MediaCoverage() {
    const apiUrl = `${BASE_URL}/api/v1/content/media-coverage/public`;
    const cachedInit = getCachedContent(apiUrl)?.data;

    // Data states
    const [header, setHeader] = useState(() => cachedInit?.header ? {
        title: cachedInit.header.title || FALLBACK_DATA.header.title,
        subtitle: cachedInit.header.subtitle || FALLBACK_DATA.header.subtitle,
    } : FALLBACK_DATA.header);
    const [entries, setEntries] = useState(() => cachedInit?.entries?.length > 0 ? cachedInit.entries : FALLBACK_DATA.entries);
    const [loading, setLoading] = useState(() => !cachedInit);

    // UI states
    const [currentIndex, setCurrentIndex] = useState(0);

    // Fetch data from API (cached across route changes)
    useEffect(() => {
        let active = true;
        fetchCachedContent(apiUrl).then((data) => {
            if (!active) return;
            if (data) {
                if (data.header) {
                    setHeader({
                        title: data.header.title || FALLBACK_DATA.header.title,
                        subtitle: data.header.subtitle || FALLBACK_DATA.header.subtitle,
                    });
                }
                if (data.entries?.length > 0) setEntries(data.entries);
            }
            setLoading(false);
        });
        return () => { active = false; };
    }, [apiUrl]);

    // Auto-slide
    useEffect(() => {
        if (entries.length === 0) return;

        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % entries.length);
        }, 7000);

        return () => clearInterval(timer);
    }, [entries.length]);

    // Loading state
    if (loading) {
        return (
            <div className="relative press overflow-hidden flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </div>
        );
    }

    const currentSlide = entries[currentIndex];

    return (
        <div className="relative press overflow-hidden">

            {/* Main Section */}
            <div className="relative z-10 flex flex-col items-center justify-center py-10">
                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-12"
                >
                    <h1 className="text-4xl font-bold text-blue-950 mb-4">
                        {header.title}
                    </h1>
                    <p className="text-gray-700 text-lg max-w-3xl mx-auto">
                        {header.subtitle}
                    </p>
                </motion.div>

                <div className="relative w-full max-w-7xl mx-auto">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlide.month}
                            initial={{ opacity: 0, x: 100 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -100 }}
                            transition={{ duration: 0.8 }}
                            className="bg-white p-4 sm:p-10 lg:p-14"
                        >
                            {/* Month Header */}
                            <div className="flex flex-col md:flex-row justify-between items-center mb-8 text-center md:text-left">
                                <h2 className="text-4xl font-bold text-pink-700">{currentSlide.month}</h2>
                                <p className=" text-pink-700 mt-4 md:mt-0 md:max-w-xl text-base lg:text-lg">
                                    {currentSlide.description}
                                </p>
                            </div>

                            {/* Image Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                {currentSlide.images.map((src, idx) => (
                                    <motion.div
                                        key={idx}
                                        whileHover={{ scale: 1.005 }}
                                        transition={{ duration: 0.4 }}
                                        className="overflow-hidden "
                                    >
                                        <img
                                            src={src}
                                            alt={`${currentSlide.month} media ${idx + 1}`}
                                            className="w-full h-[22rem] sm:h-[20rem] md:h-[24rem] lg:h-[40rem] object-contain transform transition-transform duration-700"
                                        />
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>


                {/* Dot Navigation */}
                <div className="flex flex-wrap justify-center gap-2 mt-10">
                    {entries.map((_, i) => (
                        <motion.button
                            key={i}
                            aria-label={"Media slide "+(i+1)} onClick={() => setCurrentIndex(i)}
                            whileHover={{ scale: 1.01 }}
                            className={`w-6 h-6 transition-all duration-500 ${i === currentIndex ? "bg-pink-700" : "bg-gray-900"
                                }`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}