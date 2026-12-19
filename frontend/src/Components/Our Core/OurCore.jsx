import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi"
import Header from "../Header";
import Footer from "../Footer";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        title: "Our Core Strength",
        description: "Our state-of-the-art infrastructure and precision machinery empower us to deliver excellence. Each unit of equipment symbolizes our commitment to quality, innovation, and reliability.",
    },
    equipment: [
        {
            id: 1,
            name: "Injection Moulding",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/hqkhzriqhouvesxzn7kx.png",
            description: "High-precision plastic component manufacturing ensuring consistency, efficiency, and superior surface finish across large-scale production.",
        },
        {
            id: 2,
            name: "Lathe Machine",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/zyhenocoljiazkvidgt6.webp",
            description: "Versatile machining equipment for shaping, drilling, and finishing metal components with precision and speed.",
        },
        {
            id: 3,
            name: "Grinding Machine",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/hvkbmghqoiyq8n7ts588.webp",
            description: "Ensures smooth surface finishes and high accuracy through advanced grinding processes on metal and plastic parts.",
        },
        {
            id: 4,
            name: "Milling Machine",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/ujgt9pscuovzqbdyqmav.webp",
            description: "Performs precision shaping and cutting operations for mechanical components with superior surface finish quality.",
        },
        {
            id: 5,
            name: "Muffle Furnace",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/t794baybjju7ryhdzjc9.webp",
            description: "Used for heat treatment and material testing — provides controlled high temperatures for metallurgical and polymer analysis.",
        },
        {
            id: 6,
            name: "EDM Machine",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/fyqdqlrthc01oqezfirz.webp",
            description: "Delivers precision machining of hard metals and complex shapes with exceptional surface accuracy using electrical discharge technology.",
        },
        {
            id: 7,
            name: "Compounding Kneader",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/pvsli22mup7oiwc0hvso.png",
            description: "Ensures thorough material dispersion and mixing through advanced kneading technology for enhanced polymer performance.",
        },
        {
            id: 8,
            name: "Wire Cut Machine",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/q01e0d5zc5fqpdyixrfe.webp",
            description: "Precision cutting of hard materials using wire electrodes — delivers fine details and high dimensional accuracy.",
        },
        {
            id: 9,
            name: "Compounding Roller",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/mcfqkex7y4wgnuu6ng9r.webp",
            description: "Used for blending and homogenizing raw materials to achieve uniform compound properties for industrial plastic applications.",
        },
        {
            id: 10,
            name: "Compression Moulding",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/zsz21uq5ooiteagihfqs.webp",
            description: "Produces strong, durable molded parts by applying high pressure and temperature — ideal for complex automotive components.",
        },
        {
            id: 11,
            name: "Profile Projector",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/tkyuab8gufxq3327biqe.webp",
            description: "Optical measuring device used to inspect intricate geometries and ensure dimensional accuracy of precision-engineered parts.",
        },
        {
            id: 12,
            name: "VMC Machine",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/jsljsqczfukfv3hxlpqz.webp",
            description: "Vertical machining center for high-speed milling and drilling — ensures tight tolerances and consistent performance.",
        },
        {
            id: 13,
            name: "Density Tester",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/zomn1mvof8tqq9tiixl1.webp",
            description: "Ensures consistency and reliability of polymer batches by accurately measuring material density and uniformity.",
        },
        {
            id: 14,
            name: "MFI Tester",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/bybo2thvqwbsqtgmrgqd.webp",
            description: "Determines the flow properties of thermoplastic materials — critical for maintaining melt quality and product performance.",
        },
        {
            id: 15,
            name: "VMM Machine",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/abdyudypvjzbfxojebvl.webp",
            description: "Video measuring system for non-contact precision measurement of intricate components with micron-level accuracy.",
        },
        {
            id: 16,
            name: "CMM Machine",
            image: "https://ik.imagekit.io/jaihind/Our%20Core/csajx7ac3msur6rq1loe.webp",
            description: "Coordinate measuring machine ensuring dimensional integrity and high-precision validation for complex geometries.",
        },
    ],
};

export default function OurCore() {
    // Data states
    const [header, setHeader] = useState(FALLBACK_DATA.header);
    const [equipment, setEquipment] = useState(FALLBACK_DATA.equipment);
    const [loading, setLoading] = useState(true);

    // Modal state
    const [openCert, setOpenCert] = useState(null);

    // Set page title
    useEffect(() => {
        document.title = "Our Core | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchOurCoreData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/our-core/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Use API data with fallback for each field
                    setHeader({
                        title: result.data.header?.title || FALLBACK_DATA.header.title,
                        description: result.data.header?.description || FALLBACK_DATA.header.description,
                    });

                    setEquipment(
                        result.data.equipment?.length > 0
                            ? result.data.equipment
                            : FALLBACK_DATA.equipment
                    );
                }
            } catch (err) {
                console.error("Failed to fetch our core data, using fallback:", err);
                // Fallback data is already set as initial state
            } finally {
                setLoading(false);
            }
        };

        fetchOurCoreData();
    }, []);

    // Get fallback image by equipment id
    const getFallbackImage = (id) => {
        const fallbackItem = FALLBACK_DATA.equipment.find(e => e.id === id);
        return fallbackItem?.image || "";
    };

    // Loading state
    if (loading) {
        return (
            <div>
                <Header />
                <section className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-200 via-white to-gray-200">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
                </section>
                <Footer />
            </div>
        );
    }

    return (
        <div>
            <Header />

            <section className="machines overflow-hidden">

                {/* Heading Section */}
                <div className="relative z-10 text-center max-w-5xl mx-auto mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-4xl md:text-5xl font-bold text-slate-800 mb-6"
                    >
                        {header.title}
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="text-slate-900 text-lg leading-relaxed mx-auto"
                    >
                        {header.description}
                    </motion.p>
                </div>

                {/* Product Grid */}
                <div className="relative z-10 container mx-auto grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {equipment.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: index * 0.05 }}
                            whileHover={{ scale: 1.03 }}
                            className="bg-white shadow-md rounded-2xl overflow-hidden border border-gray-200 hover:shadow-2xl transition-all duration-500 flex flex-col p-2"
                        >
                            <div className="overflow-hidden">
                                <motion.img
                                    src={item.image}
                                    alt={item.name}
                                    role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.currentTarget.click()}}} onClick={() => setOpenCert(item)}
                                    className="w-full h-56 object-contain rounded-2xl hover:scale-101 transition-transform duration-700 cursor-pointer"
                                    onError={(e) => {
                                        const fallbackImg = getFallbackImage(item.id);
                                        if (fallbackImg) e.target.src = fallbackImg;
                                    }}
                                />
                            </div>
                            <div className="p-5 flex flex-col flex-grow">
                                <h3 className="text-xl font-semibold text-pink-700 mb-2">
                                    {item.name}
                                </h3>
                                <p className="text-gray-700 text-sm leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Lightbox Modal */}
            <AnimatePresence>
                {openCert && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center mt-10 justify-center bg-black/80 backdrop-blur-sm"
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
                            className="relative bg-white rounded-2xl shadow-2xl mt-12 max-w-xl p-3 w-[90%]"
                        >
                            {/* Close Button */}
                            <button autoFocus aria-label="Close image" onKeyDown={e=>{if(e.key==="Escape")e.currentTarget.click()}}
                                onClick={()=>setOpenCert(null)}
                                className="absolute top-4 right-4 text-gray-600 hover:text-black text-2xl font-bold"
                            >
                                <FiX size={18} />
                            </button>

                            {/* Image */}
                            <img
                                src={openCert.image}
                                alt={openCert.name}
                                className="w-full max-h-[75vh] object-contain rounded-lg"
                                onError={(e) => {
                                    const fallbackImg = getFallbackImage(openCert.id);
                                    if (fallbackImg) e.target.src = fallbackImg;
                                }}
                            />

                            {/* Title */}
                            <h3 className="text-center mt-2 text-black text-lg font-semibold">
                                {openCert.name}
                            </h3>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
}