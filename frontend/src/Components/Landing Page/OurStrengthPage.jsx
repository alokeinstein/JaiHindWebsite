import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
  header: {
    title: "Engineering For Excellence",
    highlightedText: "Jai Hind Auto Tech is an IATF/ EMS/OH&S/EnMS certified company.",
    description: "Our strength lies in our diversified expertise, innovation-driven approach, and unwavering commitment to quality. Together, we deliver excellence across multiple engineering and manufacturing verticals.",
  },
  cards: [
    {
      id: 1,
      title: "QUALITY CONFIRMATION",
      description: "Every product we deliver reflects our unwavering commitment to excellence. Through rigorous testing, advanced inspection systems, and continuous process improvement, we ensure that every component meets the highest standards of precision, reliability, and durability.",
      image: "https://ik.imagekit.io/jaihind/Strength%20Home/renjreb3qjwpjicj3brp.webp",
      link: "/our-products/commercial-vehicles",
    },
    {
      id: 2,
      title: "CRITICAL PRODUCTS",
      description: "We specialize in the design and production of mission-critical automotive components that demand exceptional accuracy and performance. Our expertise enables us to support OEMs and Tier-1 suppliers with dependable solutions that drive innovation on and off the road.",
      image: "https://ik.imagekit.io/jaihind/Strength%20Home/nrnsda7ngnqjah7glusm.webp",
      link: "/our-products/commercial-vehicles",
    },
    {
      id: 3,
      title: "SOUND INFRASTRUCTURE",
      description: "Our state-of-the-art infrastructure is equipped with world-class manufacturing technology, modern CNC machinery, and advanced automation. This robust foundation empowers us to deliver consistent quality, optimize production efficiency, and meet diverse client requirements with precision.",
      image: "https://ik.imagekit.io/jaihind/Strength%20Home/ylbp8vccg0xcwqvjylpe.webp",
      link: "/our-products/commercial-vehicles",
    },
  ],
};

export default function OurStrength() {
  // Data states
  const [header, setHeader] = useState(FALLBACK_DATA.header);
  const [cards, setCards] = useState(FALLBACK_DATA.cards);
  const [loading, setLoading] = useState(true);

  const Navigate = useNavigate();

  // Fetch data from API
  useEffect(() => {
    const fetchOurStrengthData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/v1/content/our-strength/public`);
        const result = await res.json();

        if (result.success && result.data) {
          // Use API data with fallback
          if (result.data.header) {
            setHeader({
              title: result.data.header.title || FALLBACK_DATA.header.title,
              highlightedText: result.data.header.highlightedText || FALLBACK_DATA.header.highlightedText,
              description: result.data.header.description || FALLBACK_DATA.header.description,
            });
          }

          if (result.data.cards?.length > 0) {
            setCards(result.data.cards);
          }
        }
      } catch (err) {
        console.error("Failed to fetch our strength data, using fallback:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOurStrengthData();
  }, []);

  // Get fallback image by card id
  const getFallbackCardImage = (id) => {
    const fallbackCard = FALLBACK_DATA.cards.find(c => c.id === id);
    return fallbackCard?.image || "";
  };

  // Loading state
  if (loading) {
    return (
      <section className="min-h-screen bg-gray-100 py-16 px-6 md:px-16 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-gray-100 py-16 px-6 md:px-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center max-w-4xl mx-auto mb-12"
      >
        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-8">
          {header.title}
        </h2>
        <p className="text-gray-700 text-base md:text-lg leading-relaxed">
          <span className="text-pink-700 font-semibold">{header.highlightedText}</span><br /><br />
          <span className="p-4">{header.description}</span>
        </p>
      </motion.div>

      {/* Strength Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mt-16">
        {cards.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: index * 0.2 }}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden"
          >
            <div className="flex flex-col h-auto min-h-[420px] sm:min-h-[500px]">
              <div className="w-full aspect-[4/3] overflow-hidden rounded-lg border-b-2 border-black">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-fill transform hover:scale-105 transition-transform duration-700"
                  onError={(e) => {
                    const fallbackImg = getFallbackCardImage(item.id);
                    if (fallbackImg) e.target.src = fallbackImg;
                  }}
                />
              </div>

              <div className="flex flex-col flex-grow p-8">
                <h4 className="text-lg md:text-xl font-bold text-gray-900 text-left">
                  {item.title}
                </h4>
                <p className="text-gray-600 mt-8 text-sm md:text-base leading-tight text-justify">
                  {item.description}
                </p>

                <div className="mt-20">
                  <a
                    rel="noopener noreferrer"
                    className="inline-block cursor-pointer border border-pink-700 text-pink-700 px-5 py-2 rounded-sm font-medium hover:bg-pink-700 hover:text-white transition-all duration-300"
                    onClick={() => { Navigate(item.link) }}
                  >
                    Explore More
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}