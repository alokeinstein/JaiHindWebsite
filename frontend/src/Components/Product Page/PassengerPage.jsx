import Inspection from "../Inspection";
import Vehicle from "../Vehicle";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

const BASE_URL = import.meta.env.VITE_BASE_URL;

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
                { id: 109, title: "Adaptor Oil Cap", image: "https://ik.imagekit.io/jaihind/Products/adapter%20oil%20cap.webp" },
                { id: 110, title: "Bush Upper", image: "https://ik.imagekit.io/jaihind/Products/bush%20upper.webp" },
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
                { id: 118, title: "Power Window Button Caps", image: "https://ik.imagekit.io/jaihind/Products/zc7a4op8pfyolzhsy4bg.webp" },
                { id: 119, title: "IRVM", image: "https://ik.imagekit.io/jaihind/Products/hpjnacuubrbso8surtpp.webp" },
                { id: 120, title: "Release Rod", image: "https://ik.imagekit.io/jaihind/Products/realese%20rod.webp" },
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
                { id: 126, title: "MACHINING PARTS", image: "https://ik.imagekit.io/jaihind/Products/tdyjrt4wwepulb1x4gt3.webp" },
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
    { id: "hl-window-btn", x: 38, y: 34, label: "Window Button Caps", product: "Power Window Button Caps" },
    { id: "hl-fuse", x: 38, y: 52, label: "Fuse Box", product: "ASSY FUSE BOX" },
];

export default function PassengerVehicles() {
    // Data states
    const [pageSettings, setPageSettings] = useState(FALLBACK_DATA.pageSettings);
    const [heroTexts, setHeroTexts] = useState(FALLBACK_DATA.heroTexts);
    const [subcategories, setSubcategories] = useState(FALLBACK_DATA.subcategories);
    const [loading, setLoading] = useState(true);

    // UI states
    const [selectedProduct, setSelectedProduct] = useState(null);

    // Set page title
    useEffect(() => {
        document.title = "Passenger Vehicles | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/products/category-detail/2/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    if (result.data.pageSettings) {
                        setPageSettings({
                            bannerImage: result.data.pageSettings.bannerImage || FALLBACK_DATA.pageSettings.bannerImage,
                            sectionHeading: result.data.pageSettings.sectionHeading || FALLBACK_DATA.pageSettings.sectionHeading,
                            ctaHeading: result.data.pageSettings.ctaHeading || FALLBACK_DATA.pageSettings.ctaHeading,
                            ctaButtonText: result.data.pageSettings.ctaButtonText || FALLBACK_DATA.pageSettings.ctaButtonText,
                        });
                    }
                    if (result.data.heroTexts?.length > 0) {
                        setHeroTexts(result.data.heroTexts);
                    }
                    if (result.data.subcategories?.length > 0) {
                        setSubcategories(result.data.subcategories);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch passenger vehicles data, using fallback:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </div>
        );
    }

    return (
        <div>

            {/* ── Hero Section ── */}
            <Vehicle image={pageSettings.bannerImage} fallback={FALLBACK_DATA.pageSettings.bannerImage}
                groups={subcategories} texts={heroTexts} markers={HOTSPOTS} inspect={setSelectedProduct}/>

            {/* ── Selected Product Modal ── */}
            {selectedProduct && <Inspection product={selectedProduct} dismiss={()=>setSelectedProduct(null)}/>}

            {/* ── Products Section ── */}
            <section id="catalogue" tabIndex={-1} className="py-16 bg-gray-50">
                <div className="container mx-auto px-6">
                    <h2 className="text-3xl md:text-4xl font-bold text-left text-slate-800 mb-12">
                        {pageSettings.sectionHeading}
                    </h2>
                    <label className="catalogue-jump">Jump to category
                        <select value="" onChange={e=>{
                            const group = document.getElementById(e.target.value);
                            group?.focus({preventScroll:true});
                            group?.scrollIntoView();
                        }}>
                            <option disabled value="">All categories</option>
                            {subcategories.map(c=><option key={c.id} value={"parts-"+c.id}>{c.name}</option>)}
                        </select>
                    </label>

                    {subcategories.map((subcat) => (
                        <div
                            key={subcat.id} id={"parts-"+subcat.id} tabIndex={-1}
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
