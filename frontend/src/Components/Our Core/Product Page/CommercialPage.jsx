import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useRef, useCallback } from "react";
import { FiX } from "react-icons/fi";
import ContactForm from "../ContactForm";

const BASE_URL = import.meta.env.VITE_BASE_URL;
const CATEGORY_ID = 1; // Commercial Vehicles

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
                { id: 32, title: "ASSY VENTILATION DUCT", image: "https://ik.imagekit.io/jaihind/Products/nopx3njiy8ql6bmgc7ei.webp" },
                { id: 33, title: "RELAY COVER", image: "https://ik.imagekit.io/jaihind/Products/gdc0vkiw1c5ujzid9ntv.webp" },
                { id: 34, title: "CLAMP 4204", image: "https://ik.imagekit.io/jaihind/Products/dfhw4dp5bx3wtgux9hih.webp" },
                { id: 35, title: "COVER FRONT FLOOR UPPER", image: "https://ik.imagekit.io/jaihind/Products/xbvoogywubs3q26gzfbu.webp" },
                { id: 36, title: "CLUB HOUSING ACE", image: "https://ik.imagekit.io/jaihind/Products/pbwsjy5on2azk76r0rpw.webp" },
                { id: 37, title: "DOOR PULL HANDLE", image: "https://ik.imagekit.io/jaihind/Products/fgtdkjutslxysdrmqctx.webp" },
                { id: 38, title: "FUSE BOX 6803", image: "https://ik.imagekit.io/jaihind/Products/iiyprm5jsf4zmzxgulcy.webp" },
                { id: 39, title: "GRAB HANDLE A3", image: "https://ik.imagekit.io/jaihind/Products/cukstu5whooc03cay0og.webp" },
                { id: 40, title: "GRAB HANDLE A9", image: "https://ik.imagekit.io/jaihind/Products/ytcmpovej45jexusgu3s.webp" },
                { id: 41, title: "GRAB HANDLE ACE", image: "https://ik.imagekit.io/jaihind/Products/cukstu5whooc03cay0og.webp" },
                { id: 42, title: "GRAB HANDLE GNTG", image: "https://ik.imagekit.io/jaihind/Products/a4y7jtnr0uciv8jisjhd.webp" },
                { id: 43, title: "GRAB HANDLE H TON", image: "https://ik.imagekit.io/jaihind/Products/utjbnslxhzmcv3kztld8.webp" },
                { id: 44, title: "GSL COVER", image: "https://ik.imagekit.io/jaihind/Products/k32bgzuajbig5ijtwmon.webp" },
                { id: 45, title: "MODULATOR 6301", image: "https://ik.imagekit.io/jaihind/Products/dvcz9iiyquvmjfloytrm.webp" },
                { id: 46, title: "MODULATOR 6802", image: "https://ik.imagekit.io/jaihind/Products/whstiaweh16jkuoc4vph.webp" },
                { id: 47, title: "NACELLE FRONT", image: "https://ik.imagekit.io/jaihind/Products/ntxbvy37phi8l5lcahtf.webp" },
                { id: 48, title: "NACELLE REAR", image: "https://ik.imagekit.io/jaihind/Products/sgz1ajh7ynkgxdhckmxl.webp" },
                { id: 49, title: "PIPE 144", image: "https://ik.imagekit.io/jaihind/Products/Pipe%20144.jpg.jpeg" },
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

// Hotspots - positioned on the truck image (% based)
// These remain hardcoded as they're tied to specific image positions
const HOTSPOTS = [
    { id: "hl-headlamp", x: 29, y: 65, label: "Head Lamp Cover", product: "HEAD LAMP COVER FACELIFT" },
    { id: "hl-airintake", x: 20, y: 65, label: "Air Intake Grill", product: "Assy Air Intake Grill" },
    { id: "hl-orvm", x: 35, y: 45, label: "ORVM Base", product: "ORVM BASE" },
    { id: "hl-flatglass", x: 32, y: 22, label: "Flat Glass", product: "FLAT GLASS" },
    { id: "hl-mudguard", x: 80, y: 52, label: "Mudguard", product: "Mudguard" },
    { id: "hl-dashboard", x: 22, y: 37, label: "Dashboard", product: "Dashboard" },
    { id: "hl-grab", x: 25, y: 23, label: "Grab Handle", product: "Grab Handle" },
    { id: "hl-gearshift", x: 42, y: 46, label: "Gear Shift Cover", product: "Gear Shift Cover" },
    { id: "hl-door-pull", x: 56, y: 45, label: "Door Pull Handle", product: "DOOR PULL HANDLE" },
    { id: "hl-rubber-front", x: 38, y: 75, label: "Rubber Bush", product: "RUBBER BUSH" },
    { id: "hl-battery", x: 67, y: 61, label: "Battery Cover", product: "BATTERY COVER" },
];

export default function CommercialVehicles() {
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
        document.title = "Commercial Vehicles | Jai Hind Auto Industries";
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
                console.error("Failed to fetch commercial vehicles data, using fallback:", err);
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

    // Find product by title across all subcategories
    const findProductByTitle = (title) => {
        for (const sub of subcategories) {
            const product = sub.products.find(
                (p) => p.title.toLowerCase() === title.toLowerCase()
            );
            if (product) return product;
        }
        return null;
    };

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

                {/* Truck image with hotspots */}
                <div className="relative w-full max-w-6xl mx-auto px-4 pb-8">
                    <div className="relative w-full">
                        <img
                            src={pageSettings.bannerImage}
                            alt="Tata Commercial Truck"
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
                                <p className="text-gray-600 text-base leading-relaxed max-w-5xl mb-8">
                                    {category.description ||
                                        `Explore our high-performance ${category.name.toLowerCase()} crafted for strength, efficiency, and durability — built to power the future of commercial mobility.`}
                                </p>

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
                        className="px-8 py-3 border border-gray-900 rounded-full font-semibold bg-transparent hover:bg-pink-700 hover:text-white transition-all duration-300"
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