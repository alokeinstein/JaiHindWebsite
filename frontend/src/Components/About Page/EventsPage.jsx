import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTimes } from "react-icons/fa";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        title: "Moments That Define Us",
        description: "From joyful celebrations to proud achievements, every moment at Jai Hind Auto Tech Industries reflects our vibrant culture, teamwork, and shared success.",
    },
    gallery: [
        { id: 1, src: "https://ik.imagekit.io/jaihind/Events/z7pslgc21elvmwdxfiwl.webp", caption: "Birthday Celebration" },
        { id: 2, src: "https://ik.imagekit.io/jaihind/Events/rhrqprwarunx77lquuzt.webp", caption: "Ganesh Pooja 2025" },
        { id: 3, src: "https://ik.imagekit.io/jaihind/Events/cpnfmbgvziele5p6y0ef.webp", caption: "Women Empowerment" },
        { id: 4, src: "https://ik.imagekit.io/jaihind/Events/hbkrandji3gxoq55tchr.webp", caption: "Plantation Drive" },
        { id: 5, src: "https://ik.imagekit.io/jaihind/Events/fxkmv5f80ttkj72uy4iq.webp", caption: "Annual Sports Day" },
        { id: 6, src: "https://ik.imagekit.io/jaihind/Events/Annual%20heath%20Checkup%202026.webp", caption: "Annual Health Checkup" },
        { id: 7, src: "https://ik.imagekit.io/jaihind/Events/c7mt7jbserygs0tgv4qr.webp", caption: "Management Team" },
        { id: 8, src: "https://ik.imagekit.io/jaihind/Events/giqdd7uvxbweedolcsrx.webp", caption: "World Environment Day" },
        { id: 9, src: "https://ik.imagekit.io/jaihind/Events/tz0yp6qbyqbnfncilmzj.webp", caption: "Employee Recognition Ceremony" },
        { id: 10, src: "https://ik.imagekit.io/jaihind/Events/wg6c8vmzvf6fmq3mkns5.webp", caption: "Lohri Celebration" },
        { id: 11, src: "https://ik.imagekit.io/jaihind/Events/okr8vgonwcclcii3nspe.webp", caption: "Training & Workshop" },
        { id: 12, src: "https://ik.imagekit.io/jaihind/Events/gxf1syeeiiyzgmkrs9bf.webp", caption: "Factory Aerial View" },
        { id: 13, src: "https://ik.imagekit.io/jaihind/Events/fhhun2he45etuwplrvxd.webp", caption: "Factory Tour" },
        { id: 14, src: "https://ik.imagekit.io/jaihind/Events/yys0zpiqmnbcbpio2ia8.webp", caption: "Women's Day Celebtration" },
        { id: 15, src: "https://ik.imagekit.io/jaihind/Events/iid3djbqstabjlwavjrc.webp", caption: "Founder's Day" },
        { id: 16, src: "https://ik.imagekit.io/jaihind/Events/m6yoxabunvjhrmle5cux.webp", caption: "Volleyball Activity" },
        { id: 17, src: "https://ik.imagekit.io/jaihind/Events/w4jyggwxgqnfc6sjgjdq.webp", caption: "Cleanliness Drive" },
        { id: 18, src: "https://ik.imagekit.io/jaihind/Events/axpoigsnjojcusicppz9.webp", caption: "Diwali Celebration" },
        { id: 19, src: "https://ik.imagekit.io/jaihind/Events/ctutr0twzwne68ac8igu.webp", caption: "Merry Christmas 2025" },
        { id: 20, src: "https://ik.imagekit.io/jaihind/Events/Oath%20of%20Quality%202026.webp", caption: "Oath Of Quality" },
        { id: 21, src: "https://ik.imagekit.io/jaihind/Events/Poster%20Competition%202026.webp", caption: "Poster Competition" },
    ],
};

export default function EventsPage() {
    // Data states
    const [header, setHeader] = useState(FALLBACK_DATA.header);
    const [images, setImages] = useState(FALLBACK_DATA.gallery);
    const [loading, setLoading] = useState(true);

    // Modal state
    const [selectedImage, setSelectedImage] = useState(null);

    // Set page title
    useEffect(() => {
        document.title = "Our Events | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchEventsData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/events/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Use API data with fallback for each field
                    setHeader({
                        title: result.data.header?.title || FALLBACK_DATA.header.title,
                        description: result.data.header?.description || FALLBACK_DATA.header.description,
                    });

                    setImages(
                        result.data.gallery?.length > 0
                            ? [...result.data.gallery].reverse()
                            : FALLBACK_DATA.gallery
                    );
                }
            } catch (err) {
                console.error("Failed to fetch events data, using fallback:", err);
                // Fallback data is already set as initial state
            } finally {
                setLoading(false);
            }
        };

        fetchEventsData();
    }, []);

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
            {/* ===== HERO SECTION ===== */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="relative text-left"
            >
                <h1 className="text-4xl font-bold text-slate-800 mb-2 tracking-wide">
                    {header.title}
                </h1>
                <p className="text-gray-700 max-w-7xl text-lg leading-relaxed mb-12">
                    {header.description.includes("Jai Hind Auto") ? (
                        <>
                            {header.description.split("Jai Hind Auto Tech Industries")[0]}
                            <span className="text-pink-700 font-semibold">Jai Hind Auto Tech Industries</span>
                            {header.description.split("Jai Hind Auto Tech Industries")[1]}
                        </>
                    ) : (
                        header.description
                    )}
                </p>
            </motion.div>

            {/* ===== GALLERY GRID ===== */}
            <div className="container mx-auto px-6 pb-20">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {images.map((img, index) => (
                        <motion.div
                            key={img.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05, duration: 0.6 }}
                            whileHover={{ scale: 1.03 }}
                            className="relative overflow-hidden rounded-sm shadow-lg group cursor-pointer"
                            role="button" tabIndex={0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.currentTarget.click()}}} onClick={() => setSelectedImage(img)}
                        >
                            <img
                                src={img.src}
                                alt={img.caption}
                                className="w-full aspect-[4/3] object-cover transform transition-transform duration-700"
                                onError={(e) => {
                                    // Fallback image on error
                                    const fallbackImg = FALLBACK_DATA.gallery.find(i => i.id === img.id);
                                    if (fallbackImg) {
                                        e.target.src = fallbackImg.src;
                                    }
                                }}
                            />
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-end justify-center transition-opacity duration-500">
                                <p className="text-white text-lg font-semibold mb-4 text-center px-4">
                                    {img.caption}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>

            </div>

            {/* ===== LIGHTBOX MODAL ===== */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md mt-12 flex items-center justify-center z-50"
                        onClick={() => setSelectedImage(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.9 }}
                            transition={{ duration: 0.3 }}
                            className="relative max-w-5xl w-[100%] mt-8 rounded-2xl overflow-hidden"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={selectedImage.src}
                                alt={selectedImage.caption}
                                className="w-full max-h-[80vh] p-6 object-contain bg-white"
                                onError={(e) => {
                                    // Fallback image on error
                                    const fallbackImg = FALLBACK_DATA.gallery.find(i => i.id === selectedImage.id);
                                    if (fallbackImg) {
                                        e.target.src = fallbackImg.src;
                                    }
                                }}
                            />
                            <p className="text-center text-black bg-white pt-2 text-lg font-medium">
                                {selectedImage.caption}
                            </p>
                            <button autoFocus aria-label="Close image" onKeyDown={e=>{if(e.key==="Escape")e.currentTarget.click()}}
                                onClick={()=>setSelectedImage(null)}
                                className="absolute top-3 right-3 bg-white/20 hover:bg-white/30 p-2 rounded-full text-white"
                            >
                                <FaTimes className="text-xl text-black" />
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}