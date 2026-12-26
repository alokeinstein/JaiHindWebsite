import Factory from "../Factory";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

import { fetchCachedContent, getCachedContent } from "../../Utility/contentCache";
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
  const apiUrl = `${BASE_URL}/api/v1/content/our-strength/public`;
  const cachedInit = getCachedContent(apiUrl)?.data;

  // Data states
  const [header, setHeader] = useState(() => cachedInit?.header ? {
    title: cachedInit.header.title || FALLBACK_DATA.header.title,
    highlightedText: cachedInit.header.highlightedText || FALLBACK_DATA.header.highlightedText,
    description: cachedInit.header.description || FALLBACK_DATA.header.description,
  } : FALLBACK_DATA.header);
  const [cards, setCards] = useState(() => cachedInit?.cards?.length > 0 ? cachedInit.cards : FALLBACK_DATA.cards);
  const [loading, setLoading] = useState(() => !cachedInit);

  // Fetch data from API (cached across route changes)
  useEffect(() => {
    let active = true;
    fetchCachedContent(apiUrl).then((data) => {
      if (!active) return;
      if (data) {
        if (data.header) {
          setHeader({
            title: data.header.title || FALLBACK_DATA.header.title,
            highlightedText: data.header.highlightedText || FALLBACK_DATA.header.highlightedText,
            description: data.header.description || FALLBACK_DATA.header.description,
          });
        }
        if (data.cards?.length > 0) setCards(data.cards);
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [apiUrl]);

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
    <section className="works">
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
      <Factory cards={cards} fallback={getFallbackCardImage}/>
    </section>
  );
}
