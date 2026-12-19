import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    pageSettings: {
        bannerImage: "https://ik.imagekit.io/jaihind/Products%20Home/jai-hind-tata-truck.jpg.webp?updatedAt=1773809375500",
        sectionHeading: "Commercial Vehicle Strengths",
        ctaHeading: "Interested in our Commercial Vehicle Components?",
        ctaButtonText: "Contact Us",
    },
    heroTexts: [
        "Driving Excellence in Every Mile",
        "Innovating for a Greener Tomorrow",
        "Precision Engineered for Performance",
    ],
    subcategories: [
        {
            id: 1,
            name: "ASSEMBLY PARTS",
            description: "",
            products: [
                { id: 1, title: "ADAPTOR ASSY", image: "https://ik.imagekit.io/jaihind/Products/c8n6daovkrkgkbl3t9ml.webp" },
                { id: 2, title: "AIR INTAKE ASSY EDGE", image: "https://ik.imagekit.io/jaihind/Products/helieriag99oi0sgjoio.webp" },
                { id: 3, title: "Assy Air Intake Grill", image: "https://ik.imagekit.io/jaihind/Products/hdmdcxgnoo7kaczutjlk.webp" },
                { id: 4, title: "ASSY ANTENA DUMMY CAP", image: "https://ik.imagekit.io/jaihind/Products/p95yz1fkiqrgigl1ubay.webp" },
                { id: 5, title: "ASSY FUSE BOX", image: "https://ik.imagekit.io/jaihind/Products/tmywxvygrvzb0hejui2y.webp" },
                { id: 6, title: "HEAD LAMP COVER FACELIFT", image: "https://ik.imagekit.io/jaihind/Products/rvoo9aalneakwuowspe4.webp" },
                { id: 7, title: "GEAR SHIFT LEVER KNOB", image: "https://ik.imagekit.io/jaihind/Products/tx6pai0ia6fbjc4jptmx.webp" },
            ],
        },
        {
            id: 2,
            name: "ENGINE",
            description: "",
            products: [
                { id: 8, title: "COVER ASSY THERMOSTAT", image: "https://ik.imagekit.io/jaihind/Products/wwto1jsdqt2wqo5tii9g.webp" },
                { id: 9, title: "ADAPTOR ETB", image: "https://ik.imagekit.io/jaihind/Products/noiuus0sik1hhfdels90.webp" },
                { id: 10, title: "COVER TIMING", image: "https://ik.imagekit.io/jaihind/Products/ae9ynl5f9mo5b291b1ky.webp" },
                { id: 11, title: "TIMING COVERS FRONT", image: "https://ik.imagekit.io/jaihind/Products/huhl4qhjwqviob9yqbtq.webp" },
                { id: 12, title: "TIMING COVERS REAR LEFT", image: "https://ik.imagekit.io/jaihind/Products/nwyzdehuxqthcqrdnvjo.webp" },
                { id: 13, title: "TIMING COVERS REAR", image: "https://ik.imagekit.io/jaihind/Products/adwoipxfup6muiw5bsro.webp" },
                { id: 14, title: "SPACE COUNTER SHAFT", image: "https://ik.imagekit.io/jaihind/Products/pq34qretp4m6q3edaxw3.webp" },
                { id: 15, title: "THERMOSTAT WHITE", image: "https://ik.imagekit.io/jaihind/Products/i9xy1xisfwtwqrtrixwl.webp" },
            ],
        },
        {
            id: 3,
            name: "EXTERIOR PARTS",
            description: "",
            products: [
                { id: 16, title: "HOUSING GNTG", image: "https://ik.imagekit.io/jaihind/Products/cfzya6hrfp7v66vwdcpx.webp" },
                { id: 17, title: "Inner cover Assy ORVM", image: "https://ik.imagekit.io/jaihind/Products/kc2nopxkt8aw9fefd4uv.webp" },
                { id: 18, title: "Mudguard", image: "https://ik.imagekit.io/jaihind/Products/z0pvbftkhgf67iq1wanx.webp" },
                { id: 19, title: "ORVM BASE", image: "https://ik.imagekit.io/jaihind/Products/gj36vjsqrqlhiasalagh.webp" },
                { id: 20, title: "Outer Handle", image: "https://ik.imagekit.io/jaihind/Products/jv58qsjgm4rcuxltss3g.webp" },
                { id: 21, title: "FLAT GLASS", image: "https://ik.imagekit.io/jaihind/Products/ioibzb0hwmusrkozcwhu.webp" },
                { id: 22, title: "MLG COVER", image: "https://ik.imagekit.io/jaihind/Products/epiriddu2cs8c2xchat1.webp" },
                { id: 23, title: "MLG BRKT BOTTOM", image: "https://ik.imagekit.io/jaihind/Products/are8leupshpwsazeeosa.webp" },
            ],
        },
        {
            id: 4,
            name: "INTERIOR PARTS",
            description: "",
            products: [
                { id: 24, title: "BATTERY COVER", image: "https://ik.imagekit.io/jaihind/Products/mrhfscoaoip4ocaaltbd.webp" },
                { id: 25, title: "JACK HANDLE", image: "https://ik.imagekit.io/jaihind/Products/uybqaccjho3aywefsyoc.webp" },
                { id: 26, title: "UREA TANK COVER", image: "https://ik.imagekit.io/jaihind/Products/s4wwb0yqthecvectrz94.webp" },
                { id: 27, title: "ECU COVER", image: "https://ik.imagekit.io/jaihind/Products/wyb86f74a7jhbtdz1tan.webp" },
                { id: 28, title: "Grab Handle", image: "https://ik.imagekit.io/jaihind/Products/onykjbtrqhrnaxtce5ak.webp" },
                { id: 29, title: "Gear Shift Cover", image: "https://ik.imagekit.io/jaihind/Products/hfn9fhlgynydgz7oqdkg.webp" },
                { id: 30, title: "Dashboard", image: "https://ik.imagekit.io/jaihind/Products/cwcdx2azshwop828kcpe.webp" },
                { id: 31, title: "Blower Cover", image: "https://ik.imagekit.io/jaihind/Products/ktd4sfxvkdmrzvtoib9i.webp" },
            ],
        },
        {
            id: 5,
            name: "RUBBER PARTS",
            description: "",
            products: [
                { id: 50, title: "RUBBER BUSH", image: "https://ik.imagekit.io/jaihind/Products/hesjk3j8qs9rxtwltzcn.webp" },
                { id: 51, title: "RUBBER GASKET", image: "https://ik.imagekit.io/jaihind/Products/daxragofsadkwkbnksyv.webp" },
                { id: 52, title: "RUBBER GROMMET", image: "https://ik.imagekit.io/jaihind/Products/pqrqyxuhzwdqoju01mxs.webp" },
                { id: 53, title: "RUBBER STOPPER", image: "https://ik.imagekit.io/jaihind/Products/oaasa6v1ypxsswx9e7zq.webp" },
                { id: 54, title: "RUBBER HANGER", image: "https://ik.imagekit.io/jaihind/Products/wafnrmsw0w6obgqnqve3.webp" },
            ],
        },
        {
            id: 6,
            name: "MACHINING PARTS",
            description: "",
            products: [
                { id: 55, title: "MACHINING PARTS", image: "https://ik.imagekit.io/jaihind/Products/tdyjrt4wwepulb1x4gt3.webp" },
            ],
        },
    ],
};

// Hotspots positioned on the Tata 3D model image (% based)
const HOTSPOTS = [
    { id: "cv-headlamp", x: 12, y: 52, label: "Head Lamp Cover", product: "HEAD LAMP COVER FACELIFT" },
    { id: "cv-grill", x: 22, y: 58, label: "Air Intake Grill", product: "Assy Air Intake Grill" },
    { id: "cv-timing", x: 33.5, y: 63, label: "Timing Cover", product: "COVER TIMING" },
    { id: "cv-housing", x: 38.5, y: 41.5, label: "Housing GNTG", product: "HOUSING GNTG" },
    { id: "cv-dashboard", x: 23, y: 36, label: "Dashboard", product: "Dashboard" },
    { id: "cv-gearshift", x: 42.5, y: 47.5, label: "Gear Shift Knob", product: "GEAR SHIFT LEVER KNOB" },
    { id: "cv-mudguard", x: 76.5, y: 61, label: "Mudguard", product: "Mudguard" },
    { id: "cv-battery", x: 68.5, y: 67, label: "Battery Cover", product: "BATTERY COVER" },
    { id: "cv-glass", x: 31.3, y: 19.7, label: "Flat Glass", product: "FLAT GLASS" },
    { id: "cv-handle", x: 24, y: 24.5, label: "Grab Handle", product: "Grab Handle" },
    { id: "cv-door-handle", x: 53.4, y: 46, label: "Door Pull Handle", product: "DOOR PULL HANDLE" },
    { id: "cv-rubber-bush", x: 40, y: 73, label: "Rubber Bush", product: "RUBBER BUSH" },
];

export default function CommercialVehicles() {
    // Data states
    const [pageSettings, setPageSettings] = useState(FALLBACK_DATA.pageSettings);
    const [heroTexts, setHeroTexts] = useState(FALLBACK_DATA.heroTexts);
    const [subcategories, setSubcategories] = useState(FALLBACK_DATA.subcategories);
    const [loading, setLoading] = useState(true);

    // UI states
    const [heroIndex, setHeroIndex] = useState(0);
    const [activeHotspot, setActiveHotspot] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [activeCategory, setActiveCategory] = useState(null);

    const navigate = useNavigate();
    const categoryRefs = useRef({});

    // Set page title
    useEffect(() => {
        document.title = "Commercial Vehicles | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/products/category-detail/1/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Page settings
                    if (result.data.pageSettings) {
                        setPageSettings({
                            bannerImage: result.data.pageSettings.bannerImage || FALLBACK_DATA.pageSettings.bannerImage,
                            sectionHeading: result.data.pageSettings.sectionHeading || FALLBACK_DATA.pageSettings.sectionHeading,
                        });
                    }

                    // Hero texts
                    if (result.data.heroTexts?.length > 0) {
                        setHeroTexts(result.data.heroTexts);
                    }

                    // Subcategories with products
                    if (result.data.subcategories?.length > 0) {
                        setSubcategories(result.data.subcategories);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch commercial vehicles data, using fallback:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Auto-slide hero text
    useEffect(() => {
        if (heroTexts.length === 0) return;

        const interval = setInterval(() => {
            setHeroIndex((prev) => (prev + 1) % heroTexts.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [heroTexts.length]);

    // Set first category as active
    useEffect(() => {
        if (subcategories.length > 0 && !activeCategory) {
            setActiveCategory(subcategories[0].id);
        }
    }, [subcategories, activeCategory]);

    // Find product by title for hotspot
    const findProductByTitle = (title) => {
        for (const subcat of subcategories) {
            const product = subcat.products.find(p =>
                p.title.toLowerCase() === title.toLowerCase()
            );
            if (product) return product;
        }
        return null;
    };

    // Handle hotspot click
    const handleHotspotClick = (hotspot) => {
        setActiveHotspot(hotspot.id);
        const product = findProductByTitle(hotspot.product);
        if (product) {
            setSelectedProduct(product);
        }
    };

    // Scroll to category
    const scrollToCategory = (categoryId) => {
        setActiveCategory(categoryId);
        categoryRefs.current[categoryId]?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </div>
        );
    }

    return (
        <div>
            {/* Hero Section with 3D Model */}
            <section className="w-full bg-white pt-8">
                {/* Hero Text */}
                <div className="px-2 md:px-4 mb-4">
                    <AnimatePresence mode="wait">
                        <motion.h2
                            key={heroIndex}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.6 }}
                            className="text-2xl md:text-4xl font-bold text-slate-800"
                        >
                            {heroTexts[heroIndex]}
                        </motion.h2>
                    </AnimatePresence>

                    {/* Instruction text */}
                    <div className="flex items-center gap-2 mt-3 text-gray-500 text-sm">
                        <span>Hover on the</span>
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-pink-600 text-white text-xs font-bold">+</span>
                        <span>markers to explore our parts</span>
                    </div>
                </div>

                {/* Image + Hotspots */}
                <div className="relative w-full aspect-[2/1] min-h-48 overflow-hidden">
                    <img
                        src={pageSettings.bannerImage}
                        alt="Commercial Vehicle"
                        className="w-full h-full object-fill"
                        onError={(e) => {
                            e.target.src = FALLBACK_DATA.pageSettings.bannerImage;
                        }}
                    />

                    {/* Hotspots */}
                    {/* <div className="absolute inset-0 hidden md:block">
                        {HOTSPOTS.map((hotspot) => (
                            <motion.button
                                key={hotspot.id}
                                className={`absolute w-6 h-6 rounded-full border-2 border-white cursor-pointer z-20 ${activeHotspot === hotspot.id
                                    ? "bg-pink-600 scale-125"
                                    : "bg-pink-700 hover:bg-pink-500"
                                    }`}
                                style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                                onClick={() => handleHotspotClick(hotspot)}
                                whileHover={{ scale: 1.3 }}
                                animate={{
                                    boxShadow: activeHotspot === hotspot.id
                                        ? "0 0 20px rgba(219, 39, 119, 0.8)"
                                        : "0 0 10px rgba(255, 255, 255, 0.5)",
                                }}
                            >
                                <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                    {hotspot.label}
                                </span>
                            </motion.button>
                        ))}
                    </div> */}

                    {/* Hotspots */}
                    <div className="absolute inset-0 hidden md:block">
                        {HOTSPOTS.map((hotspot) => {
                            const product = findProductByTitle(hotspot.product);
                            return (
                                <div
                                    key={hotspot.id}
                                    className={`absolute ${activeHotspot === hotspot.id ? "z-30" : "z-10"}`}
                                    style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                                    onMouseEnter={() => setActiveHotspot(hotspot.id)}
                                    onMouseLeave={() => setActiveHotspot(null)}
                                >

                                    {/* Dot */}
                                    <div className="relative">
                                        {/* Ping ring */}
                                        {activeHotspot === hotspot.id && (
                                            <span className="absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75 animate-ping" />
                                        )}
                                        <motion.button
                                            aria-label={hotspot.label || hotspot.product}
                                            onClick={()=>handleHotspotClick(hotspot)}
                                            onFocus={()=>setActiveHotspot(hotspot.id)}
                                            onBlur={()=>setActiveHotspot(null)}
                                            className={`relative w-6 h-6 rounded-full border-2 border-white cursor-pointer ${activeHotspot === hotspot.id
                                                ? "bg-pink-600"
                                                : "bg-white/30 hover:bg-pink-500"
                                                }`}
                                            whileHover={{ scale: 1.3 }}
                                        />
                                    </div>

                                    {/* Tooltip — same parent, isliye mouseLeave fire nahi hoga */}
                                    {activeHotspot === hotspot.id && product && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.9, y: 5 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="absolute z-30 bg-white rounded-xl shadow-2xl p-2 w-28"
                                            style={{ top: "110%", left: "50%", transform: "translateX(-50%)" }}
                                        >
                                            <img loading="lazy"
                                                src={product.image}
                                                alt={product.title}
                                                className="w-full h-20 object-contain rounded-lg mb-1"
                                            />
                                            <p className="text-xs font-semibold text-slate-800 text-center">
                                                {product.title}
                                            </p>
                                        </motion.div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Selected Product Modal */}
            <AnimatePresence>
                {selectedProduct && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => {
                            setSelectedProduct(null);
                            setActiveHotspot(null);
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative bg-white rounded-2xl p-6 max-w-md w-[90%] shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => {
                                    setSelectedProduct(null);
                                    setActiveHotspot(null);
                                }}
                                aria-label="Close product" autoFocus onKeyDown={e=>{if(e.key==="Escape")e.currentTarget.click()}} className="absolute top-4 right-4 text-gray-500 hover:text-black text-2xl"
                            >
                                ✕
                            </button>
                            <img
                                src={selectedProduct.image}
                                alt={selectedProduct.title}
                                className="w-full h-64 object-contain rounded-lg mb-4"
                            />
                            <h3 className="text-xl font-bold text-slate-800 text-center">
                                {selectedProduct.title}
                            </h3>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Products Section */}
            <section className="py-16 bg-gray-50">
                <div className="container mx-auto px-6">
                    <h2 className="text-3xl md:text-4xl font-bold text-left text-slate-800 mb-12">
                        {pageSettings.sectionHeading}
                    </h2>

                    {subcategories.map((subcat) => (
                        <div
                            key={subcat.id}
                            ref={(el) => (categoryRefs.current[subcat.id] = el)}
                            className="mb-16"
                        >
                            <h3 className="text-2xl font-semibold text-pink-700 mb-8 border-b-2 border-pink-200 pb-2">
                                {subcat.name}
                            </h3>

                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                                {subcat.products.map((product, index) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.4, delay: index * 0.05 }}
                                        whileHover={{ scale: 1.03, y: -5 }}
                                        className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-all"
                                        role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setSelectedProduct(product)}}}
                                        onClick={() => setSelectedProduct(product)}
                                    >
                                        <div className="aspect-square overflow-hidden">
                                            <img loading="lazy"
                                                src={product.image}
                                                alt={product.title}
                                                className="w-full h-full object-contain p-4 hover:scale-110 transition-transform duration-500"
                                            />
                                        </div>
                                        <div className="p-3 border-t">
                                            <p className="text-sm font-medium text-slate-700 text-center break-words">
                                                {product.title}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

        </div>
    );
}