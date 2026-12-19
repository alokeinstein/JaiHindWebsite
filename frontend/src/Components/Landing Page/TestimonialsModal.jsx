import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { FaQuoteLeft } from "react-icons/fa";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
  header: {
    title: "Our Testimonials",
  },
  testimonials: [
    {
      id: 1,
      name: "Mr. Rakesh Gupta",
      text: "Jai Hind Auto Tech Industries is India's leading automobile manufacturing company. Its diverse portfolio includes commercial and passenger vehicles.",
    },
    {
      id: 2,
      name: "Mr. K.P.S Raghuwanshi (ACMA UNIDO INDIA)",
      text: "Jai Hind Auto Tech Industries is breaking gender barriers by empowering women across roles — from front office to manufacturing. The company's dedication to women's empowerment and skill upgradation has been recognized by the United Nations in India.",
    },
    {
      id: 3,
      name: "Mr. Anal Vijay (Plant Head, TML-Pantnagar)",
      text: "Jai Hind focuses on skill development through structured training programs across production, assembly, and quality departments — empowering its workforce with modern industrial capabilities.",
    },
    {
      id: 4,
      name: "Mr. Anurag Varma (SQA, TML-Pantnagar)",
      text: "Jai Hind Auto Tech has earned several awards for outstanding performance in ACMA cluster programs and quality circle presentations, proving their commitment to excellence and innovation.",
    },
    {
      id: 5,
      name: "Mr. Vikrant (TML Pune)",
      text: "Jai Hind nurtures a culture that blends teamwork with youthful vibrancy. Weekly sports and fun activities foster a stress-free environment and boost productivity.",
    },
    {
      id: 6,
      name: "Mr. Neeraj  (V Guard)",
      text: "It was a great expenditure to see the process, very well visualisation perfect.",
    },
    {
      id: 7,
      name: "Mr. Virendra Singh Mehra",
      text: "Nice plant visit, lots of engagement activities by the plant team. It's really great. Thank you for your nice hospitality.",
    },
    {
      id: 8,
      name: "Mr. Neeraj  (V Guard)",
      text: "It was a great expenditure to see the process, very well visualisation perfect.",
    },
    {
      id: 9,
      name: "Ashutosh Sharma",
      text: "Dear Tejram Singh, M.D., Jai Hind Auto Tech, You are a wonderful person and great leader. I wish you great success.",
    },
    {
      id: 10,
      name: "Parikshit Yadav (Epack Durable Ltd.)",
      text: "Good to see your production process & the organization's positive approach towards continuous improvement.",
    },
    {
      id: 11,
      name: "Apex Group of Institutions",
      text: "Thank you for encouraging our students. This was the best experience staff  is co operating. All the best for the future.",
    },
  ],
};

export default function TestimonialCarousel3D() {
  // Data states
  const [header, setHeader] = useState(FALLBACK_DATA.header);
  const [testimonials, setTestimonials] = useState(FALLBACK_DATA.testimonials);
  const [loading, setLoading] = useState(true);

  // UI states
  const [index, setIndex] = useState(0);
  const intervalRef = useRef(null);

  const next = () => setIndex((i) => (i + 1) % testimonials.length);

  // Fetch data from API
  useEffect(() => {
    const fetchTestimonialsData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/v1/content/testimonials/public`);
        const result = await res.json();

        if (result.success && result.data) {
          // Use API data with fallback
          if (result.data.header) {
            setHeader({
              title: result.data.header.title || FALLBACK_DATA.header.title,
            });
          }

          if (result.data.testimonials?.length > 0) {
            setTestimonials(result.data.testimonials);
          }
        }
      } catch (err) {
        console.error("Failed to fetch testimonials data, using fallback:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonialsData();
  }, []);

  // Auto-slide every 4s
  useEffect(() => {
    if (testimonials.length === 0) return;
    startAuto();
    return stopAuto;
  }, [testimonials.length]);

  const startAuto = () => {
    stopAuto();
    intervalRef.current = setInterval(next, 4000);
  };
  const stopAuto = () => clearInterval(intervalRef.current);

  // Loading state
  if (loading) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-[100vh] bg-gradient-to-b from-gray-100 to-gray-900 py-12 px-4 overflow-hidden">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[100vh] bg-gradient-to-b from-gray-100 to-gray-900 py-12 px-4 overflow-hidden">
      <h2 className="text-3xl md:text-4xl font-bold mb-20 md:mb-12 text-gray-900 dark:text-gray-500">
        {header.title}
      </h2>

      <div className="relative w-full max-w-5xl h-[400px] flex items-center justify-center perspective-[1200px]">
        {testimonials.map((t, i) => {
          const diff = (i - index + testimonials.length) % testimonials.length;

          let scale = 0.6;
          let opacity = 0.4;
          let zIndex = 0;
          let x = 0;

          if (diff === 0) {
            scale = 1;
            opacity = 1;
            zIndex = 10;
          } else if (diff === 1 || diff === testimonials.length - 1) {
            scale = 0.7;
            opacity = 0.7;
            zIndex = 5;
            x = diff === 1 ? 250 : -250;
          } else if (diff === 2 || diff === testimonials.length - 2) {
            scale = 0.5;
            opacity = 0.5;
            zIndex = 1;
            x = diff === 2 ? 450 : -450;
          } else {
            opacity = 0;
            scale = 0.4;
          }

          return (
            <motion.div
              key={t.id}
              className="absolute w-[80%] md:w-[70%] bg-white dark:bg-gray-800 text-gray-950 dark:text-gray-200 shadow-2xl rounded-3xl p-8 md:p-10 text-center border border-gray-200"
              style={{ zIndex }}
              animate={{ x, scale, opacity }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            >
              <div className="flex justify-center mb-4">
                <div className="bg-pink-700 text-white p-4 rounded-full shadow-md">
                  <FaQuoteLeft className="text-2xl" />
                </div>
              </div>
              <p className="text-lg leading-relaxed mb-6 italic">"{t.text}"</p>
              <h4 className="text-xl font-semibold text-pink-700 dark:text-pink-700">
                {t.name}
              </h4>
            </motion.div>
          );
        })}
      </div>

      {/* Oval Dots Navigation */}
      <div className="flex justify-center mt-20 md:mt-12 space-x-3">
        {testimonials.map((_, i) => (
          <motion.button
            key={i}
            onClick={() => {
              stopAuto();
              setIndex(i);
              startAuto();
            }}
            className="rounded-full h-3"
            animate={{
              width: i === index ? 20 : 8,
              backgroundColor: i === index ? "#6366F1" : "#D1D5DB",
            }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          />
        ))}
      </div>
    </div>
  );
}