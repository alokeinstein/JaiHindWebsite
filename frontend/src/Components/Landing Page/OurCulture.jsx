import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { HiArrowRight } from "react-icons/hi";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    title: "Our Culture & People",
    companyName: "Jai Hind Auto Tech",
    mainParagraph: "At Jai Hind Auto Tech, our culture is built on collaboration, integrity, and innovation. We take pride in fostering a workplace where every individual is encouraged to learn, contribute, and grow — together shaping a future of excellence and sustainability.",
    secondaryParagraph: "The employees grow, we grow. Jai Hind Auto Tech empowers its people with the tools, resources, and support they need to excel in their roles — keeping the passion and purpose alive every single day.",
    buttonText: "Explore Opportunities",
    buttonLink: "/careers",
    image: "https://ik.imagekit.io/jaihind/lurm6nypomahlcjgv5jq.webp?updatedAt=1771219816355",
};

export default function OurCulture() {
    // Data state
    const [data, setData] = useState(FALLBACK_DATA);
    const [loading, setLoading] = useState(true);

    const Navigate = useNavigate();

    // Fetch data from API
    useEffect(() => {
        const fetchOurCultureData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/our-culture/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    setData({
                        title: result.data.title || FALLBACK_DATA.title,
                        companyName: result.data.companyName || FALLBACK_DATA.companyName,
                        mainParagraph: result.data.mainParagraph || FALLBACK_DATA.mainParagraph,
                        secondaryParagraph: result.data.secondaryParagraph || FALLBACK_DATA.secondaryParagraph,
                        buttonText: result.data.buttonText || FALLBACK_DATA.buttonText,
                        buttonLink: result.data.buttonLink || FALLBACK_DATA.buttonLink,
                        image: result.data.image || FALLBACK_DATA.image,
                    });
                }
            } catch (err) {
                console.error("Failed to fetch our culture data, using fallback:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchOurCultureData();
    }, []);

    // Loading state
    if (loading) {
        return (
            <section className="relative min-h-screen flex flex-col md:flex-row bg-gray-100 overflow-hidden items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </section>
        );
    }

    return (
        <section className="relative min-h-screen flex flex-col md:flex-row bg-gray-100 overflow-hidden">
            {/* LEFT SIDE IMAGE */}
            <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 1 }}
                className="md:w-[90%] w-[100%] flex justify-center items-center h-[40vh] md:h-screen p-2 rounded-2xl overflow-hidden"
            >
                <img
                    src={data.image}
                    alt="Our Culture"
                    className="w-auto h-[85vh] md:h-[60vh] object-contain md:object-fill rounded-2xl shadow-lg"
                    onError={(e) => {
                        e.target.src = FALLBACK_DATA.image;
                    }}
                />
            </motion.div>

            {/* RIGHT SIDE CONTENT */}
            <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 1 }}
                className="md:w-1/2 w-full flex flex-col justify-center px-8 md:px-16 py-12"
            >
                <div className="max-w-lg mx-auto text-justify md:text-left space-y-6">
                    <h2 className="text-2xl md:text-4xl font-bold text-slate-800">
                        {data.title}
                    </h2>

                    <p className="text-gray-700 text-xl leading-relaxed">
                        At <span className="font-semibold text-pink-700">{data.companyName}</span>,
                        {" "}{data.mainParagraph.replace(`At ${data.companyName}, `, "").replace(`At Jai Hind Auto Tech, `, "")}
                    </p>

                    <p className="text-gray-700 text-base leading-relaxed">
                        {data.secondaryParagraph}
                    </p>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center bg-pink-700 text-white px-6 py-3 rounded-lg shadow-md hover:bg-pink-600 transition-all font-semibold mt-4"
                        onClick={() => (Navigate(data.buttonLink))}
                    >
                        {data.buttonText} <HiArrowRight className="ml-2 text-xl" />
                    </motion.button>
                </div>
            </motion.div>
        </section>
    );
}