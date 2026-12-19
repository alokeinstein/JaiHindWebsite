import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { HiArrowRight } from "react-icons/hi";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        subtitle: "Find your way to our",
        title: "Products & Solutions",
    },
    divisions: [
        {
            id: 1,
            title: "Engine Parts Division",
            description:
                "Jai Hind Auto Tech's Engine Parts Division specializes in precision-engineered components that ensure optimal engine performance, durability, and efficiency. With state-of-the-art machining and quality systems, we deliver critical parts that meet the highest OEM standards for both two-wheeler and four-wheeler segments.",
            images: [
                "https://ik.imagekit.io/jaihind/Products%20Home/enrpc0glj2kfvdbg3ozm.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/xw2uu30bjtpyyld3oddi.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/x1nnwiciz9fzwkw7u11c.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/ai4cstuitm2sashenc3e.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/vyo4r7ru0nvubq0r4ngk.webp",
            ],
            link: "our-products/commercial-vehicles",
        },
        {
            id: 2,
            title: "Interior Division",
            description:
                "Our Exterior & Interior Division delivers innovative and aesthetically superior components that enhance both the design and functionality of vehicles. From precision exterior trims to ergonomic interior parts, Jai Hind Auto Tech ensures world-class quality and seamless integration across all vehicle platforms.",
            images: [
                "https://ik.imagekit.io/jaihind/Products%20Home/ourrxizxpi6ytoxzxgx8.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/kyrm0gfgloyggttyoxze.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/ef1blswgxnagnyo3vyvf.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/hnbuv4hq5p5sbamlja8g.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/aywt2cyqkutrhz8id8pv.webp",
            ],
            link: "our-products/commercial-vehicles",
        },
        {
            id: 3,
            title: "Exterior Division",
            description:
                "The Injection Moulding Division at Jai Hind Auto Tech is equipped with advanced molding technology to produce high-precision plastic components for diverse automotive applications. Our focus on quality, consistency, and lightweight engineering helps OEMs achieve superior performance and sustainability.",
            images: [
                "https://ik.imagekit.io/jaihind/Products%20Home/xznaryyckjo4tog3jxwh.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/y4vvpwmjgpati58kqbts.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/ey87g7prrvtnzhyo8ebb.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/r5tzjgu7xlwe5j9vz7kn.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/ohcsyuavwrk7fvqchluv.webp",
            ],
            link: "our-products/commercial-vehicles",
        },
        {
            id: 4,
            title: "Rubber Moulding Division",
            description:
                "Jai Hind Auto Tech's Rubber Moulding Division manufactures durable and high-performance rubber components that provide vibration damping, sealing, and noise reduction across automotive systems. Our precision moulding processes ensure consistent quality and superior mechanical strength.",
            images: [
                "https://ik.imagekit.io/jaihind/Products%20Home/sepsflpghj02ffnmg8ho.webp",
                "https://ik.imagekit.io/jaihind/Products%20Home/cjxeo7kzbslqooaljsan.webp",
            ],
            link: "our-products/commercial-vehicles",
        },
    ],
};

export default function ProductsSection() {
    // Data states
    const [header, setHeader] = useState(FALLBACK_DATA.header);
    const [divisions, setDivisions] = useState(FALLBACK_DATA.divisions);
    const [loading, setLoading] = useState(true);

    // UI states
    const [activeTab, setActiveTab] = useState(FALLBACK_DATA.divisions[0].id);

    const Navigate = useNavigate();

    // Fetch data from API
    useEffect(() => {
        const fetchLandingProductsData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/landing-products/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Use API data with fallback
                    if (result.data.header) {
                        setHeader({
                            subtitle: result.data.header.subtitle || FALLBACK_DATA.header.subtitle,
                            title: result.data.header.title || FALLBACK_DATA.header.title,
                        });
                    }

                    if (result.data.divisions?.length > 0) {
                        setDivisions(result.data.divisions);
                        setActiveTab(result.data.divisions[0].id);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch landing products data, using fallback:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchLandingProductsData();
    }, []);

    // Loading state
    if (loading) {
        return (
            <section className="relative min-h-screen bg-[#333333] py-20 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </section>
        );
    }

    return (
        <section className="relative min-h-screen bg-[#333333] py-20">
            <div className="container mx-auto px-6 md:px-12 grid md:grid-cols-[35%_60%] gap-12">
                {/* LEFT SIDE */}
                <div>
                    <motion.h3
                        initial={{ opacity: 0, y: -20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="text-lg text-white font-semibold"
                    >
                        {header.subtitle}
                    </motion.h3>
                    <motion.h2
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="text-3xl md:text-4xl font-extrabold text-slate-200 mb-8"
                    >
                        {header.title}
                    </motion.h2>

                    {/* Tabs (desktop) */}
                    <div className="hidden lg:flex flex-col space-y-3">
                        {divisions.map((p) => (
                            <button
                                key={p.id}
                                onClick={() => setActiveTab(p.id)}
                                className={`text-left px-6 py-4 rounded-md transition-all duration-300 border-b border-white/80 ${activeTab === p.id
                                    ? "bg-gray-100 text-black"
                                    : "bg-transparent text-white hover:bg-white/20"
                                    }`}
                            >
                                {p.title}
                            </button>
                        ))}
                    </div>

                    {/* Accordion (mobile) */}
                    <div className="lg:hidden">
                        {divisions.map((p) => (
                            <div key={p.id} className="border-b border-white/80">
                                <button
                                    onClick={() =>
                                        setActiveTab(activeTab === p.id ? null : p.id)
                                    }
                                    className="w-full text-left py-3 text-white font-semibold flex justify-between items-center"
                                >
                                    {p.title}
                                    <span className="text-white font-bold text-2xl">
                                        {activeTab === p.id ? "−" : "+"}
                                    </span>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* RIGHT SIDE (Product Info) */}
                <AnimatePresence mode="wait">
                    {divisions.map(
                        (p) =>
                            p.id === activeTab && (
                                <motion.div
                                    key={p.id}
                                    initial={{ opacity: 0, x: 40 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -40 }}
                                    transition={{ duration: 0.5 }}
                                    className="text-white"
                                >
                                    <h4 className="text-2xl font-bold mb-4">{p.title}</h4>
                                    <p className="text-white/80 mb-6">{p.description}</p>

                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-3">
                                        {p.images.map((img, i) => (
                                            <motion.img
                                                key={i}
                                                src={img}
                                                alt={p.title}
                                                className="rounded-lg shadow-lg bg-gray-200 transition-transform"
                                                whileHover={{ scale: 1.01 }}
                                            />
                                        ))}
                                    </div>

                                    <div
                                        onClick={() => Navigate(p.link)}
                                        className="inline-flex items-center mt-8 text-white/80 font-semibold hover:scale-105 hover:text-pink-600 transition cursor-pointer"
                                    >
                                        <span>VIEW ALL PRODUCTS</span>
                                        <HiArrowRight className="ml-2 text-lg" />
                                    </div>

                                </motion.div>
                            )
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}