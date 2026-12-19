import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        title: "Our CSR Initiatives",
        description: `At Jai Hind Auto Industries, we believe that true progress goes beyond business success. Our Corporate Social Responsibility initiatives are focused on creating positive social, environmental, and economic impact — ensuring that the communities around us grow along with us. From environmental conservation and healthcare to education and skill development, every effort we make reflects our commitment to a sustainable and inclusive future.`,
    },
    bannerImages: [
        "https://ik.imagekit.io/jaihind/CSR/wcw8ypkvbn0lxi6xk1np.webp",
        "https://ik.imagekit.io/jaihind/CSR/jjm4kxqment4kedy8w8k.webp",
        "https://ik.imagekit.io/jaihind/CSR/za3onfijkclflldfo2t8.webp",
        "https://ik.imagekit.io/jaihind/CSR/pvmwlnatvu1wcdenkckq.webp",
        "https://ik.imagekit.io/jaihind/CSR/kge3uikxbe3kapnyedcg.webp",
    ],
    initiatives: [
        {
            id: 1,
            title: "Plantation Drive",
            image: "https://ik.imagekit.io/jaihind/CSR/i5x2nsncadgpyaxco6ti.webp",
            description: "We actively participate in large-scale tree plantation drives around our industrial units to contribute to environmental balance, reduce our carbon footprint, and support a sustainable tomorrow.",
        },
        {
            id: 2,
            title: "Eye Check-Up Camp",
            image: "https://ik.imagekit.io/jaihind/CSR/ogvoyhkapzxi9xnohdyr.webp",
            description: "Jai Hind Auto Industries regularly conducts free eye check-up camps for local communities, ensuring better vision, health awareness, and improved quality of life for all participants.",
        },
        {
            id: 3,
            title: "Annual Health Check-Up Camp",
            image: "https://ik.imagekit.io/jaihind/CSR/nswgt9log4pnkmdfngjz.jpg",
            description: "Jai Hind Auto Industries regularly conducts yearly free health check-up camps for local communities, ensuring better vision, health awareness, and improved quality of life for all participants.",
        },
    ],
    closingStatement: `"Empowering communities, enriching lives, and engineering a sustainable future — that's our promise at Jai Hind Auto Industries."`,
};

export default function CSRPage() {
    // Data states
    const [header, setHeader] = useState(FALLBACK_DATA.header);
    const [bannerImages, setBannerImages] = useState(FALLBACK_DATA.bannerImages);
    const [initiatives, setInitiatives] = useState(FALLBACK_DATA.initiatives);
    const [closingStatement, setClosingStatement] = useState(FALLBACK_DATA.closingStatement);
    const [loading, setLoading] = useState(true);

    // Slider state
    const [bannerIndex, setBannerIndex] = useState(0);

    // Set page title
    useEffect(() => {
        document.title = "CSR | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchCSRData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/csr-page/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Use API data with fallback for each field
                    setHeader({
                        title: result.data.header?.title || FALLBACK_DATA.header.title,
                        description: result.data.header?.description || FALLBACK_DATA.header.description,
                    });

                    setBannerImages(
                        result.data.bannerImages?.length > 0
                            ? result.data.bannerImages
                            : FALLBACK_DATA.bannerImages
                    );

                    setInitiatives(
                        result.data.initiatives?.length > 0
                            ? result.data.initiatives
                            : FALLBACK_DATA.initiatives
                    );

                    setClosingStatement(
                        result.data.closingStatement || FALLBACK_DATA.closingStatement
                    );
                }
            } catch (err) {
                console.error("Failed to fetch CSR data, using fallback:", err);
                // Fallback data is already set as initial state
            } finally {
                setLoading(false);
            }
        };

        fetchCSRData();
    }, []);

    // Auto-slide effect
    useEffect(() => {
        if (bannerImages.length === 0) return;

        const timer = setInterval(() => {
            setBannerIndex((prev) => (prev + 1) % bannerImages.length);
        }, 5000);

        return () => clearInterval(timer);
    }, [bannerImages.length]);

    // Loading state
    if (loading) {
        return (
            <section className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </section>
        );
    }

    return (
        <section className="overflow-hidden">
            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="max-w-7xl text-left mb-12 px-4 sm:px-6 lg:px-0 mx-auto"
            >
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                    {header.title}
                </h1>
                <p className="text-gray-700 text-lg leading-relaxed text-justify">
                    {header.description.includes("Jai Hind Auto Industries") ? (
                        <>
                            At <span className="font-semibold text-pink-700">Jai Hind Auto Industries</span>,
                            {header.description.replace(/^At Jai Hind Auto Industries,?/i, "")}
                        </>
                    ) : (
                        header.description
                    )}
                </p>
            </motion.div>

            {/* Banner Section */}
            {bannerImages.length > 0 && (
                <div className="relative md:left-16 bg-white w-full md:w-[90%] h-[30vh] sm:h-[60vh] md:h-[80vh] rounded-2xl overflow-hidden mb-20 shadow-xl">
                    <AnimatePresence mode="wait">
                        <motion.img
                            key={bannerIndex}
                            src={bannerImages[bannerIndex]}
                            alt="CSR Banner"
                            initial={{ opacity: 0, scale: 1.05 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 1 }}
                            className="absolute inset-0 w-full h-full md:h-[80vh] object-contain"
                            onError={(e) => {
                                // Fallback image on error
                                e.target.src = FALLBACK_DATA.bannerImages[0];
                            }}
                        />
                    </AnimatePresence>
                </div>
            )}

            {/* CSR Initiatives List */}
            {initiatives.length > 0 && (
                <div className="flex flex-col gap-20 px-4 sm:px-6 lg:px-0">
                    {initiatives.map((initiative, index) => (
                        <motion.div
                            key={initiative.id}
                            initial={{ opacity: 0, x: index % 2 === 0 ? -100 : 100 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            viewport={{ once: true }}
                            className={`flex flex-col md:flex-row items-center justify-center gap-10 md:gap-16 ${index % 2 !== 0 ? "md:flex-row-reverse" : ""
                                }`}
                        >
                            {/* Image */}
                            <div className="w-full md:w-1/2 flex justify-center">
                                <img
                                    src={initiative.image}
                                    alt={initiative.title}
                                    className="w-full max-w-full h-64 sm:h-72 md:h-80 object-fill rounded-xl shadow-lg hover:scale-[1.02] transition-transform duration-500"
                                    onError={(e) => {
                                        // Fallback image on error
                                        const fallbackInitiative = FALLBACK_DATA.initiatives.find(i => i.id === initiative.id);
                                        if (fallbackInitiative) {
                                            e.target.src = fallbackInitiative.image;
                                        }
                                    }}
                                />
                            </div>

                            {/* Text */}
                            <div className="w-full md:w-1/2 text-center md:text-left px-2 sm:px-4">
                                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-3">
                                    {initiative.title}
                                </h2>
                                <p className="text-gray-600 text-base sm:text-lg leading-relaxed">
                                    {initiative.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Closing Statement */}
            {closingStatement && (
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="max-w-7xl mx-auto text-center mt-24 mb-12 px-4"
                >
                    <p className="text-gray-700 text-lg md:text-xl leading-relaxed italic">
                        {closingStatement.includes("Jai Hind Auto Industries") ? (
                            <>
                                {closingStatement.split("Jai Hind Auto Industries")[0]}
                                <span className="text-pink-700 font-semibold">Jai Hind Auto Industries</span>
                                {closingStatement.split("Jai Hind Auto Industries")[1]}
                            </>
                        ) : (
                            closingStatement
                        )}
                    </p>
                </motion.div>
            )}
        </section>
    );
}