import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        title: "Awards & Achievements",
        description: "Jai Hind Auto Industries has consistently earned recognition across national and international platforms — a reflection of our relentless pursuit of innovation, precision, and customer satisfaction. Each award is a tribute to our dedication and craftsmanship in the automotive industry.",
    },
    slides: [
        {
            image: "https://ik.imagekit.io/jaihind/Awards/hlz77waagb2hf7cmgm0g.webp",
            text: "Our Team - The Backbone of Every Achievement",
        },
        {
            image: "https://ik.imagekit.io/jaihind/Awards/woamau3adeih4jykflbi.webp",
            text: "Celebrating Excellence, Passion & Progress",
        },
        {
            image: "https://ik.imagekit.io/jaihind/Awards/lspyvgizk34ydbj5elcr.webp",
            text: "Celebrating Excellence, Passion & Progress",
        },
    ],
    categories: [
        {
            id: 1,
            name: "Industry Certifications",
            slug: "industry-certifications",
            sectionTitle: "Industry Certification",
            hasLightbox: true,
            items: [
                { id: 1, title: "IATF Certificate", image: "https://ik.imagekit.io/jaihind/Awards/iir1rlxhl0kn379fdpxy.webp?updatedAt=1771220279530" },
                { id: 2, title: "OHSAS Certificate", image: "https://ik.imagekit.io/jaihind/Awards/oi75j81qskyjzsdghbr6.webp?updatedAt=1771220303607" },
                { id: 3, title: "EMS Certificate", image: "https://ik.imagekit.io/jaihind/Awards/nyp2h8z8j4bzslrprnae.webp?updatedAt=1771220331695" },
                { id: 4, title: "ENMS Certificate", image: "https://ik.imagekit.io/jaihind/Awards/h2xavwyn2zsyyvoh1hhp.webp?updatedAt=1771220369484" },
            ],
        },
        {
            id: 2,
            name: "Certificates & Appreciation",
            slug: "certificates-appreciation",
            sectionTitle: "Certificates & Appreciation",
            hasLightbox: true,
            items: [
                { id: 1, title: "ACMA Excellence Award 2024", image: "https://ik.imagekit.io/jaihind/Awards/qjqr1abmimajerf1cdoe.webp" },
                { id: 2, title: "Best Enterprise Award 2022", image: "https://ik.imagekit.io/jaihind/Awards/smrqbxmkwsdc0wh6hpda.webp" },
                { id: 3, title: "Lean Intermediate (MSEME) 2022", image: "https://ik.imagekit.io/jaihind/Awards/pstpjm5fsmorofowb1ds.webp" },
                { id: 4, title: "Excellence in Manufacturing 2021", image: "https://ik.imagekit.io/jaihind/Awards/yodwzwm5v4asmbmb0czb.webp" },
                { id: 5, title: "Excellence in Human Resource 2021", image: "https://ik.imagekit.io/jaihind/Awards/saq1sz8whzgxrwfmwz04.webp" },
            ],
        },
        {
            id: 3,
            name: "Awards & Appreciation",
            slug: "awards-appreciation",
            sectionTitle: "Awards & Appreciation",
            hasLightbox: false,
            items: [
                { id: 1, title: "Kaizen Competition 2025", image: "https://ik.imagekit.io/jaihind/Awards/gngxjxwiodepxymfdnrs.webp" },
                { id: 2, title: "Star Performer Award 2024", image: "https://ik.imagekit.io/jaihind/Awards/robq3391czsnrs1p4cxf.webp" },
                { id: 3, title: "AMCA Outstanding Overall Performance 2024", image: "https://ik.imagekit.io/jaihind/Awards/exnsjfivdsz1uwtkwgv6.webp" },
                { id: 4, title: "ACMA Atmanirbhar Award 2021", image: "https://ik.imagekit.io/jaihind/Awards/vugcfqnztfplbiqsnlvh.png" },
                { id: 5, title: "Quality Circle Competition 2021", image: "https://ik.imagekit.io/jaihind/Awards/ulxng4peq74kwrlzzjv1.webp" },
                { id: 6, title: "Quality Circle Competition 2020", image: "https://ik.imagekit.io/jaihind/Awards/oodnlrv6m1xfuihja7bt.webp" },
            ],
        },
    ],
};

export default function Achievements() {
    // Data states
    const [header, setHeader] = useState(FALLBACK_DATA.header);
    const [slides, setSlides] = useState(FALLBACK_DATA.slides);
    const [categories, setCategories] = useState(FALLBACK_DATA.categories);
    const [loading, setLoading] = useState(true);

    // Slider state
    const [current, setCurrent] = useState(0);

    // Modal state
    const [openCert, setOpenCert] = useState(null);

    // Set page title
    useEffect(() => {
        document.title = "Our Achievements | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchAchievements = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/achievements/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Use API data with fallback for each field
                    setHeader({
                        title: result.data.header?.title || FALLBACK_DATA.header.title,
                        description: result.data.header?.description || FALLBACK_DATA.header.description,
                    });

                    setSlides(
                        result.data.slides?.length > 0
                            ? result.data.slides
                            : FALLBACK_DATA.slides
                    );

                    setCategories(
                        result.data.categories?.length > 0
                            ? result.data.categories
                            : FALLBACK_DATA.categories
                    );
                }
            } catch (err) {
                console.error("Failed to fetch achievements, using fallback:", err);
                // Fallback data is already set as initial state
            } finally {
                setLoading(false);
            }
        };

        fetchAchievements();
    }, []);

    // Auto-slide effect
    useEffect(() => {
        if (slides.length === 0) return;

        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = setInterval(() => {
            setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
        }, 5000);

        return () => clearInterval(interval);
    }, [slides.length]);

    // Get categories by slug with fallback
    const getCategory = (slug) => {
        const apiCategory = categories.find((cat) => cat.slug === slug);
        if (apiCategory) return apiCategory;

        // Fallback to default category
        return FALLBACK_DATA.categories.find((cat) => cat.slug === slug);
    };

    const industryCertifications = getCategory("industry-certifications");
    const certificatesAppreciation = getCategory("certificates-appreciation");
    const awardsAppreciation = getCategory("awards-appreciation");

    // Get fallback image for a category item
    const getFallbackImage = (categorySlug, itemId) => {
        const fallbackCategory = FALLBACK_DATA.categories.find(c => c.slug === categorySlug);
        const fallbackItem = fallbackCategory?.items.find(i => i.id === itemId);
        return fallbackItem?.image || "";
    };

    // Loading state
    if (loading) {
        return (
            <section className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </section>
        );
    }

    return (
        <section>
            {/* Heading & Subtext */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-left mb-8"
            >
                <h2 className="text-2xl md:text-4xl font-bold text-slate-800 mb-6">
                    {header.title}
                </h2>
                <p className="text-gray-700 max-w-6xl text-lg leading-relaxed">
                    {header.description}
                </p>
            </motion.div>

            {/* Hero Slider */}
            {slides.length > 0 && (
                <div className="relative h-[45vh] sm:h-[50vh] md:h-[80vh] w-full md:max-w-7xl mx-auto overflow-hidden mb-20 rounded-2xl shadow-lg">
                    <AnimatePresence>
                        <motion.div
                            key={current}
                            initial={{ opacity: 0, scale: 1.05 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 1 }}
                            className="absolute inset-0 flex justify-center items-center"
                        >
                            <img
                                src={slides[current]?.image}
                                alt="Award Banner"
                                className="w-full h-full object-cover object-center"
                                onError={(e) => {
                                    // Fallback image on error
                                    if (FALLBACK_DATA.slides[current]) {
                                        e.target.src = FALLBACK_DATA.slides[current].image;
                                    }
                                }}
                            />

                            {/* Overlay Text */}
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center md:justify-start px-4 sm:px-6">
                                <motion.h3
                                    key={slides[current]?.text}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.8 }}
                                    className="text-white text-center mt-4 md:text-left text-lg sm:text-2xl md:text-4xl font-semibold md:font-bold max-w-md sm:max-w-2xl md:max-w-3xl leading-snug"
                                >
                                    {slides[current]?.text}
                                </motion.h3>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Pagination Dots */}
                    <div className="absolute bottom-4 sm:bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 sm:gap-3">
                        {slides.map((_, i) => (
                            <button
                                key={i}
                                aria-label={"Award "+(i+1)} onClick={() => setCurrent(i)}
                                className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${i === current ? "bg-white/90 scale-125" : "bg-white/40"
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Industry Certifications */}
            {industryCertifications && industryCertifications.items?.length > 0 && (
                <>
                    <h3 className="text-lg md:text-3xl font-semibold text-pink-700 mb-12">
                        {industryCertifications.sectionTitle || "Industry Certification"}
                    </h3>

                    <div className="container mx-auto px-6 grid cursor-pointer grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        {industryCertifications.items.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1, duration: 0.6 }}
                                className="relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-500"
                            >
                                <div className="overflow-hidden flex justify-center items-center">
                                    <motion.img
                                        src={item.image}
                                        onClick={() => industryCertifications.hasLightbox && setOpenCert(item)}
                                        alt={item.title}
                                        className="w-full h-[350px] object-fill transform transition-transform duration-700"
                                        onError={(e) => {
                                            const fallbackImg = getFallbackImage("industry-certifications", item.id);
                                            if (fallbackImg) e.target.src = fallbackImg;
                                        }}
                                    />
                                </div>
                                <div className="p-2 text-center">
                                    <h3 className="text-base font-semibold text-slate-900">
                                        {item.title}
                                    </h3>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </>
            )}

            {/* Certificates & Appreciation */}
            {certificatesAppreciation && certificatesAppreciation.items?.length > 0 && (
                <>
                    <h3 className="text-lg md:text-3xl font-semibold text-pink-700 mb-12">
                        {certificatesAppreciation.sectionTitle || "Certificates & Appreciation"}
                    </h3>

                    <div className="container mx-auto px-6 grid cursor-pointer grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        {certificatesAppreciation.items.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1, duration: 0.6 }}
                                className="relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-500"
                            >
                                <div className="overflow-hidden flex justify-center items-center">
                                    <motion.img
                                        src={item.image}
                                        alt={item.title}
                                        onClick={() => certificatesAppreciation.hasLightbox && setOpenCert(item)}
                                        className="w-full h-[350px] object-fill transform transition-transform duration-700"
                                        onError={(e) => {
                                            const fallbackImg = getFallbackImage("certificates-appreciation", item.id);
                                            if (fallbackImg) e.target.src = fallbackImg;
                                        }}
                                    />
                                </div>
                                <div className="p-2 text-center">
                                    <h3 className="text-base font-semibold text-slate-900">
                                        {item.title}
                                    </h3>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </>
            )}

            {/* Awards & Appreciation */}
            {awardsAppreciation && awardsAppreciation.items?.length > 0 && (
                <>
                    <h3 className="text-lg md:text-3xl font-semibold text-pink-700 mb-12">
                        {awardsAppreciation.sectionTitle || "Awards & Appreciation"}
                    </h3>

                    <div className="container mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                        {awardsAppreciation.items.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 40 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1, duration: 0.6 }}
                                className="relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-500"
                            >
                                <div className="overflow-hidden flex justify-center items-center">
                                    <motion.img
                                        src={item.image}
                                        alt={item.title}
                                        className="w-full h-[300px] object-contain transform transition-transform duration-700"
                                        onError={(e) => {
                                            const fallbackImg = getFallbackImage("awards-appreciation", item.id);
                                            if (fallbackImg) e.target.src = fallbackImg;
                                        }}
                                    />
                                </div>
                                <div className="p-2 border-t-2 border-gray-600 text-center">
                                    <h3 className="text-base font-semibold text-slate-900">
                                        {item.title}
                                    </h3>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </>
            )}

            {/* Lightbox Modal */}
            <AnimatePresence>
                {openCert && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center mt-12 justify-center bg-black/70 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setOpenCert(null)}
                    >
                        {/* Modal Box */}
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative bg-white rounded-2xl shadow-2xl mb-16 mt-24 max-w-xl w-[90%] p-6"
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setOpenCert(null)}
                                className="absolute top-4 right-4 text-gray-600 hover:text-black text-2xl font-bold"
                            >
                                ✕
                            </button>

                            {/* Image */}
                            <img
                                src={openCert.image}
                                alt={openCert.title}
                                className="w-full max-h-[70vh] object-contain rounded-lg"
                            />

                            {/* Title */}
                            <h3 className="mt-4 text-center text-lg font-semibold text-slate-800">
                                {openCert.title}
                            </h3>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}