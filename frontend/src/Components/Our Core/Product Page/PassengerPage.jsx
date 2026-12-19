import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef, useCallback } from "react";
import { FiX } from "react-icons/fi";
import ContactForm from "../ContactForm";

const BASE_URL = import.meta.env.VITE_BASE_URL;
const CATEGORY_ID = 2; // Passenger Vehicles

// Fallback data in case API fails
const FALLBACK_DATA = {
    pageSettings: {
        bannerImage: "https://ik.imagekit.io/jaihind/Products%20Home/skoda-3d-model.jpg.webp?updatedAt=1773809629754",
        sectionHeading: "Passenger Vehicle Strengths",
        ctaHeading: "Interested in our Passenger Vehicle Components?",
        ctaButtonText: "Contact Us",
    },
    heroTexts: [
        "Driving Excellence in Every Mile",
        "Innovating for a Greener Tomorrow",
        "Precision Engineered for Performance",
    ],
    subcategories: [
        {
            id: 7,
            name: "ASSEMBLY PARTS",
            description: "",
            products: [
                { id: 101, title: "ADAPTOR ASSY", image: "https://ik.imagekit.io/jaihind/Products/c8n6daovkrkgkbl3t9ml.webp" },
                { id: 102, title: "AIR INTAKE ASSY EDGE", image: "https://ik.imagekit.io/jaihind/Products/helieriag99oi0sgjoio.webp" },
                { id: 103, title: "Assy Air Intake Grill", image: "https://ik.imagekit.io/jaihind/Products/hdmdcxgnoo7kaczutjlk.webp" },
                { id: 104, title: "ASSY ANTENA DUMMY CAP", image: "https://ik.imagekit.io/jaihind/Products/p95yz1fkiqrgigl1ubay.webp" },
                { id: 105, title: "ASSY FUSE BOX", image: "https://ik.imagekit.io/jaihind/Products/tmywxvygrvzb0hejui2y.webp" },
                { id: 106, title: "HEAD LAMP COVER FACELIFT", image: "https://ik.imagekit.io/jaihind/Products/rvoo9aalneakwuowspe4.webp" },
                { id: 107, title: "GEAR SHIFT LEVER KNOB", image: "https://ik.imagekit.io/jaihind/Products/tx6pai0ia6fbjc4jptmx.webp" },
            ],
        },
        {
            id: 8,
            name: "ENGINE",
            description: "",
            products: [
                { id: 108, title: "COVER TIMING 112", image: "https://ik.imagekit.io/jaihind/Products/ewmt4dcqrxsod6f2tqkr.webp" },
                { id: 109, title: "Adaptor Oil Cap", image: "https://ik.imagekit.io/jaihind/Products/adapter%20oil%20cap.webp?updatedAt=1771228082081" },
                { id: 110, title: "Bush Upper", image: "https://ik.imagekit.io/jaihind/Products/bush%20upper.webp?updatedAt=1771228367864" },
                { id: 111, title: "Cylinder Head Cap", image: "https://ik.imagekit.io/jaihind/Products/cijh6fnophbbijvrwqg6.webp" },
            ],
        },
        {
            id: 9,
            name: "EXTERIOR PARTS",
            description: "",
            products: [
                { id: 112, title: "Radiator Grill 271", image: "https://ik.imagekit.io/jaihind/Products/uu2ykr5rf4zlccqdmkmn.png" },
                { id: 113, title: "Thar Grill", image: "https://ik.imagekit.io/jaihind/Products/dtnpzwzclwzb0fkaqhwo.webp" },
                { id: 114, title: "X445 Roof Rail", image: "https://ik.imagekit.io/jaihind/Products/tuvqzdxerrcg6xqedl2s.png" },
                { id: 115, title: "VW 271 Radiator Grill", image: "https://ik.imagekit.io/jaihind/Products/lriiadtnnnsghne94xzm.png" },
            ],
        },
        {
            id: 10,
            name: "INTERIOR PARTS",
            description: "",
            products: [
                { id: 116, title: "609 Dashboard", image: "https://ik.imagekit.io/jaihind/Products/wit5op9lcty45hmgtlxs.webp" },
                { id: 117, title: "X44 Glove Box", image: "https://ik.imagekit.io/jaihind/Products/z61t9jv5m35khovqd5dq.png" },
                { id: 118, title: "Power Window Button Caps ", image: "https://ik.imagekit.io/jaihind/Products/zc7a4op8pfyolzhsy4bg.webp" },
                { id: 119, title: "IRVM", image: "https://ik.imagekit.io/jaihind/Products/hpjnacuubrbso8surtpp.webp" },
                { id: 120, title: "Release Rod", image: "https://ik.imagekit.io/jaihind/Products/realese%20rod.webp?updatedAt=1771227771105" },
                { id: 121, title: "Window Winding Handle", image: "https://ik.imagekit.io/jaihind/Products/yg3z68ktlf2we4i5lylz.webp" },
            ],
        },
        {
            id: 11,
            name: "RUBBER PARTS",
            description: "",
            products: [
                { id: 122, title: "RUBBER BUSH", image: "https://ik.imagekit.io/jaihind/Products/hesjk3j8qs9rxtwltzcn.webp" },
                { id: 123, title: "RUBBER GASKET", image: "https://ik.imagekit.io/jaihind/Products/daxragofsadkwkbnksyv.webp" },
                { id: 124, title: "RUBBER GROMMET", image: "https://ik.imagekit.io/jaihind/Products/pqrqyxuhzwdqoju01mxs.webp" },
                { id: 125, title: "RUBBER STOPPER", image: "https://ik.imagekit.io/jaihind/Products/oaasa6v1ypxsswx9e7zq.webp" },
            ],
        },
        {
            id: 12,
            name: "MACHINING PARTS",
            description: "",
            products: [
                { id: 126, title: "MACHINING PARTS", image: "https://res.cloudinary.com/dj280o2bu/image/upload/v1770030831/tdyjrt4wwepulb1x4gt3.webp" },
            ],
        },
    ],
};

// Hotspots positioned on the Skoda 3D model image (% based)
const HOTSPOTS = [
    { id: "hl-headlamp", x: 30, y: 60, label: "Head Lamp Cover", product: "HEAD LAMP COVER FACELIFT" },
    { id: "hl-radiator-grill", x: 20, y: 64, label: "Radiator Grill", product: "Radiator Grill 271" },
    { id: "hl-oil-cap", x: 18, y: 45, label: "Adaptor Oil Cap", product: "Adaptor Oil Cap" },
    { id: "hl-cylinder-head", x: 28, y: 43, label: "Cylinder Head Cap", product: "Cylinder Head Cap" },
    { id: "hl-roof-rail", x: 50, y: 13, label: "Roof Rail", product: "X445 Roof Rail" },
    { id: "hl-antenna", x: 74, y: 13, label: "Antenna Cap", product: "ASSY ANTENA DUMMY CAP" },
    { id: "hl-irvm", x: 48, y: 24, label: "IRVM", product: "IRVM" },
    { id: "hl-dashboard", x: 47, y: 35, label: "Dashboard", product: "609 Dashboard" },
    { id: "hl-gearshift", x: 52, y: 49, label: "Gear Shift Knob", product: "GEAR SHIFT LEVER KNOB" },
    { id: "hl-window-btn", x: 38, y: 34, label: "Window Button Caps", product: "Power Window Button Caps " },
    { id: "hl-fuse", x: 38, y: 52, label: "Fuse Box", product: "ASSY FUSE BOX" },
];

export default function PassengerVehicles() {
    // Data states
    const [pageSettings, setPageSettings] = useState(FALLBACK_DATA.pageSettings);
    const [heroTexts, setHeroTexts] = useState(FALLBACK_DATA.heroTexts);
    const [subcategories, setSubcategories] = useState(FALLBACK_DATA.subcategories);
    const [loading, setLoading] = useState(true);

    // UI states
    const [activeText, setActiveText] = useState(0);
    const [lightbox, setLightbox] = useState(null);
    const [contactOpen, setContactOpen] = useState(false);
    const [highlightedProduct, setHighlightedProduct] = useState(null);
    const [activeHotspot, setActiveHotspot] = useState(null);
    const productRefs = useRef({});

    // Set page title
    useEffect(() => {
        document.title = "Passenger Vehicles | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/products/category-detail/${CATEGORY_ID}/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Page settings
                    if (result.data.pageSettings) {
                        setPageSettings({
                            bannerImage: result.data.pageSettings.bannerImage || FALLBACK_DATA.pageSettings.bannerImage,
                            sectionHeading: result.data.pageSettings.sectionHeading || FALLBACK_DATA.pageSettings.sectionHeading,
                            ctaHeading: result.data.pageSettings.ctaHeading || FALLBACK_DATA.pageSettings.ctaHeading,
                            ctaButtonText: result.data.pageSettings.ctaButtonText || FALLBACK_DATA.pageSettings.ctaButtonText,
                        });
                    }

                    // Hero texts
                    setHeroTexts(
                        result.data.heroTexts?.length > 0
                            ? result.data.heroTexts
                            : FALLBACK_DATA.heroTexts
                    );

                    // Subcategories with products
                    setSubcategories(
                        result.data.subcategories?.length > 0
                            ? result.data.subcategories
                            : FALLBACK_DATA.subcategories
                    );
                }
            } catch (err) {
                console.error("Failed to fetch passenger vehicles data, using fallback:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Auto-rotate hero texts
    useEffect(() => {
        if (heroTexts.length === 0) return;

        const interval = setInterval(() => {
            setActiveText((prev) => (prev + 1) % heroTexts.length);
        }, 3000);

        return () => clearInterval(interval);
    }, [heroTexts.length]);

    // Clear highlight after 2.5 seconds
    useEffect(() => {
        if (highlightedProduct) {
            const timeout = setTimeout(() => setHighlightedProduct(null), 2500);
            return () => clearTimeout(timeout);
        }
    }, [highlightedProduct]);

    // Generate a unique product ID from title
    const getProductId = (title) => `product-${title.replace(/\s+/g, "-").toLowerCase()}`;

    const handleHotspotClick = useCallback((hotspot) => {
        setActiveHotspot(hotspot.id);
        const productId = getProductId(hotspot.product);
        const el = productRefs.current[productId];
        if (el) {
            const yOffset = -100;
            const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({ top: y, behavior: "smooth" });
            setTimeout(() => {
                setHighlightedProduct(productId);
                setActiveHotspot(null);
            }, 600);
        }
    }, []);

    // Get fallback image for a product
    const getFallbackImage = (productTitle) => {
        for (const sub of FALLBACK_DATA.subcategories) {
            const product = sub.products.find(
                (p) => p.title.toLowerCase() === productTitle.toLowerCase()
            );
            if (product) return product.image;
        }
        return "";
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-white">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </div>
        );
    }

    return (
        <div>
            {/* HERO SECTION WITH INTERACTIVE HOTSPOTS */}
            <div className="relative w-full bg-gradient-to-b from-slate-50 to-white">
                {/* Heading overlay */}
                <div className="relative z-10 pt-8 pb-4 px-6 md:px-12">
                    <div className="relative h-14 md:h-16">
                        {heroTexts.map((text, index) => (
                            <motion.h2
                                key={index}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{
                                    opacity: activeText === index ? 1 : 0,
                                    y: activeText === index ? 0 : 20,
                                }}
                                transition={{ duration: 0.8 }}
                                className="text-slate-800 text-3xl md:text-5xl font-semibold absolute"
                            >
                                {text}
                            </motion.h2>
                        ))}
                    </div>
                    <p className="text-slate-500 text-sm md:text-base mt-4">
                        Click on the{" "}
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-pink-700 text-white text-xs font-bold align-middle mx-1">
                            +
                        </span>{" "}
                        markers to explore our parts
                    </p>
                </div>

                {/* Car image with hotspots */}
                <div className="relative w-full max-w-6xl mx-auto px-4 pb-8">
                    <div className="relative w-full">
                        <img
                            src={pageSettings.bannerImage}
                            alt="Passenger Vehicle 3D Model"
                            className="w-full h-auto object-contain"
                            draggable={false}
                            onError={(e) => {
                                e.target.src = FALLBACK_DATA.pageSettings.bannerImage;
                            }}
                        />

                        {/* Hotspot markers */}
                        {HOTSPOTS.map((hotspot) => (
                            <motion.button
                                key={hotspot.id}
                                className="absolute group z-20"
                                style={{
                                    left: `${hotspot.x}%`,
                                    top: `${hotspot.y}%`,
                                    transform: "translate(-50%, -50%)",
                                }}
                                onClick={() => handleHotspotClick(hotspot)}
                                whileHover={{ scale: 1.3 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                {/* Pulse ring */}
                                <span className="absolute inset-0 rounded-full bg-pink-500 opacity-30 animate-ping" />

                                {/* Marker dot */}
                                <span
                                    className={`relative flex items-center justify-center w-3 h-3 md:w-4 md:h-4 rounded-full shadow-lg cursor-pointer transition-all duration-300 ${activeHotspot === hotspot.id
                                        ? "bg-slate-800 text-white scale-125"
                                        : "bg-white text-pink-700 border-2 border-pink-600 hover:bg-pink-700 hover:text-white"
                                        }`}
                                />

                                {/* Tooltip */}
                                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-xl">
                                    {hotspot.label}
                                    <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
                                </span>
                            </motion.button>
                        ))}
                    </div>
                </div>
            </div>

            {/* PRODUCT CATEGORIES */}
            <section className="py-16 px-4 md:px-8 overflow-x-auto">
                <h2 className="text-left text-3xl font-semibold mb-10 text-gray-800">
                    {pageSettings.sectionHeading}
                </h2>

                <div className="space-y-20">
                    {subcategories.map((category, index) => (
                        <div key={category.id}>
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                                className="text-left"
                            >
                                <h3 className="text-2xl font-semibold text-pink-700 mb-3">
                                    {category.name}
                                </h3>

                                {/* Product Grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center">
                                    {category.products.map((product, i) => {
                                        const productId = getProductId(product.title);
                                        const isHighlighted = highlightedProduct === productId;

                                        return (
                                            <motion.div
                                                key={product.id}
                                                ref={(el) => {
                                                    if (el) productRefs.current[productId] = el;
                                                }}
                                                id={productId}
                                                whileHover={{ scale: 1.05 }}
                                                animate={
                                                    isHighlighted
                                                        ? {
                                                            boxShadow: [
                                                                "0 0 0 0 rgba(190, 24, 93, 0)",
                                                                "0 0 0 8px rgba(190, 24, 93, 0.3)",
                                                                "0 0 0 4px rgba(190, 24, 93, 0.15)",
                                                                "0 0 0 8px rgba(190, 24, 93, 0.3)",
                                                                "0 0 0 0 rgba(190, 24, 93, 0)",
                                                            ],
                                                        }
                                                        : {}
                                                }
                                                transition={
                                                    isHighlighted
                                                        ? { duration: 2, ease: "easeInOut" }
                                                        : {}
                                                }
                                                className={`rounded-xl shadow-sm hover:shadow-md transition-all duration-500 overflow-hidden cursor-pointer w-full ${isHighlighted
                                                    ? "bg-pink-50 ring-2 ring-pink-600"
                                                    : "bg-gray-50"
                                                    }`}
                                                onClick={() => setLightbox({ title: product.title, img: product.image })}
                                            >
                                                <img
                                                    src={product.image}
                                                    alt={product.title}
                                                    className="w-full h-44 object-contain bg-white"
                                                    onError={(e) => {
                                                        const fallbackImg = getFallbackImage(product.title);
                                                        if (fallbackImg) e.target.src = fallbackImg;
                                                    }}
                                                />
                                                <p
                                                    className={`text-center p-3 text-sm font-medium transition-colors duration-500 ${isHighlighted
                                                        ? "text-pink-800 bg-pink-100"
                                                        : "text-gray-800"
                                                        }`}
                                                >
                                                    {product.title}
                                                </p>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                            {index !== subcategories.length - 1 && (
                                <div className="h-1 bg-gradient-to-r from-slate-800 via-slate-400 to-slate-50 mt-12 rounded-full w-full" />
                            )}
                        </div>
                    ))}
                </div>

                <div className="border-gray-800 border-b-4 mt-12 rounded-full" />

                {/* Contact CTA */}
                <div className="mt-12 text-center">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-2xl font-semibold mb-6 text-gray-800"
                    >
                        {pageSettings.ctaHeading}
                    </motion.h2>
                    <motion.button
                        onClick={() => setContactOpen(true)}
                        whileTap={{ scale: 0.95 }}
                        className="px-8 py-3 border border-gray-900 rounded-full bg-transparent hover:bg-pink-700 hover:text-white font-semibold transition-all duration-300"
                    >
                        {pageSettings.ctaButtonText}
                    </motion.button>
                </div>
            </section>

            {/* LIGHTBOX MODAL */}
            <AnimatePresence>
                {lightbox && (
                    <motion.div
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm flex justify-center items-center z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLightbox(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.8 }}
                            transition={{ duration: 0.3 }}
                            className="relative max-w-2xl bg-white mt-6 rounded-xl w-full mx-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={lightbox.img}
                                alt={lightbox.title}
                                className="w-full h-[70vh] object-contain rounded-lg"
                                onError={(e) => {
                                    const fallbackImg = getFallbackImage(lightbox.title);
                                    if (fallbackImg) e.target.src = fallbackImg;
                                }}
                            />
                            <p className="text-center mt-4 text-black text-lg font-semibold">
                                {lightbox.title}
                            </p>
                            <button
                                className="absolute top-4 right-4 text-black text-3xl font-bold"
                                onClick={() => setLightbox(null)}
                            >
                                <FiX />
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <ContactForm isOpen={contactOpen} onClose={() => setContactOpen(false)} />
        </div>
    );
}