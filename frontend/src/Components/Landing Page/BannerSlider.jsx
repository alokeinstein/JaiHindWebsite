import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const LOCAL_VIDEO_URL = "/IntroFinal.mp4";

// Fallback data in case API fails
const FALLBACK_DATA = {
  heroTexts: [
    { id: 1, text: "Precision Engineering for Every Ride" },
    { id: 2, text: "Drive with Power and Passion" },
    { id: 3, text: "Where Technology Meets Performance" },
    { id: 4, text: "Engineered for Indian Roads" },
    { id: 5, text: "Your Partner in Automotive Excellence" },
  ],
};

const BannerSlider = () => {
  // Data states
  const [heroTexts, setHeroTexts] = useState(FALLBACK_DATA.heroTexts);
  const [loading, setLoading] = useState(true);

  // Slider state
  const [textIndex, setTextIndex] = useState(0);

  const navigate = useNavigate();

  // Fetch data from API
  useEffect(() => {
    const fetchBannerData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/v1/content/banner/public`);
        const result = await res.json();

        if (result.success && result.data) {
          setHeroTexts(
            result.data.heroTexts?.length > 0
              ? result.data.heroTexts
              : FALLBACK_DATA.heroTexts
          );
        }
      } catch (err) {
        console.error("Failed to fetch banner data, using fallback:", err);
        // Fallback data is already set as initial state
      } finally {
        setLoading(false);
      }
    };

    fetchBannerData();
  }, []);

  // Auto-slide every 10 seconds
  useEffect(() => {
    if (heroTexts.length === 0) return;

    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % heroTexts.length);
    }, 10000);

    return () => clearInterval(interval);
  }, [heroTexts.length]);

  // Loading state - show video immediately with fallback
  if (loading) {
    return (
      <div className="relative w-full overflow-hidden">
        <div className="relative w-full mt-20 h-[500px] sm:h-[625px]">
          <video
            src={LOCAL_VIDEO_URL}
            autoPlay
            muted
            loop
            playsInline
            className="absolute w-full h-full object-fill top-0 left-0"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden">
      {/* Video container */}
      <div className="relative w-full mt-20 h-[500px] sm:h-[625px]">
        <AnimatePresence mode="wait">
          <motion.video
            src={LOCAL_VIDEO_URL}
            autoPlay
            muted
            loop
            playsInline
            className="absolute w-full h-full object-fill top-0 left-0"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        </AnimatePresence>

        {/* Hero Text */}
        <div className="absolute inset-0 flex flex-col justify-center items-start px-6 md:px-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={textIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-4xl"
            >
              <h1 className="text-lg sm:text-2xl md:text-5xl font-bold text-white drop-shadow-xl mb-4">
                {heroTexts[textIndex]?.text}
              </h1>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-2 px-5 py-2 sm:px-6 sm:py-3 text-white font-medium rounded-sm backdrop-blur-3xl bg-white/20 hover:bg-pink-700 transition-all duration-300"
                onClick={() => navigate("/our-products")}
              >
                Explore More
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default BannerSlider;