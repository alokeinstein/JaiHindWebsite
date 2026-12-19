import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { HiArrowRight } from "react-icons/hi";
import { FiMapPin } from "react-icons/fi";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
  header: {
    title: "Smarter Solutions For",
    highlightedTitle: "Industries & People",
    description: "Jai Hind has been a significant player in the automotive industry for almost two decades. Our philosophy is to always put the customer first, this commitment guides every action of our company because customer satisfaction is our top priority.",
    buttonText: "Explore More",
  },
  plants: [
    {
      id: 1,
      name: "Pantnagar Plant",
      company: "JAI HIND AUTO TECH INDUSTRIES",
      address: "Plot No. 24C, Sector 11, Tata Vendor Park IIE Sidcul, Pantnagar Udham Singh Nagar, Uttarakhand 263153",
      image: "https://ik.imagekit.io/jaihind/Group%20Companies/ilqdxuldarwc1xsnejnx.webp",
    },
    {
      id: 2,
      name: "Pune Plant",
      company: "JAI HIND AUTO TECH INDUSTRIES",
      address: "Gate No. 1181, Near Philips, Post- Vasuli, Pune, Maharashtra 410501",
      image: "https://ik.imagekit.io/jaihind/Group%20Companies/lnclkwpaxmymqookzo45.webp",
    },
    {
      id: 3,
      name: "Pune Plant",
      company: "JH EV Motors Pvt. Ltd.",
      address: "Gate No. 1181, Near Philips, Post- Vasuli, Pune, Maharashtra 410501",
      image: "https://ik.imagekit.io/jaihind/Group%20Companies/ettr6ip7ck2ytbq4l7vd.webp",
    },
  ],
  stats: [
    { id: 1, icon: "https://ik.imagekit.io/jaihind/GIFS/mjb0sherazurlb2nd66s.gif", number: "31", suffix: "", label: "Years of Experience" },
    { id: 2, icon: "https://ik.imagekit.io/jaihind/GIFS/loiw02tn2k3luy2ppsc2.gif", number: "5", suffix: "", label: "Plants & Offices" },
    { id: 3, icon: "https://ik.imagekit.io/jaihind/GIFS/gkaiqna7na1d6zonussq.gif", number: "25", suffix: "", label: "Product Models" },
    { id: 4, icon: "https://ik.imagekit.io/jaihind/GIFS/oykresxcozo2slrksek0.gif", number: "50", suffix: "+", label: "Valuable Customers" },
    { id: 5, icon: "https://ik.imagekit.io/jaihind/GIFS/de4zjhclzuimoctgvhd0.gif", number: "200", suffix: "+", label: "Engineers" },
    { id: 6, icon: "https://ik.imagekit.io/jaihind/GIFS/e9h2tz9jpdt5jie1pdtn.gif", number: "6", suffix: "+", label: "Partnerships" },
  ],
};

// Counter that starts when visible
const Counter = ({ target, suffix = "", trigger }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    const end = parseInt(target, 10);
    const duration = 1500;
    const startTime = performance.now();
    let rafId;

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [target, trigger]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
};

export default function GroupCompanies() {
  // Data states
  const [header, setHeader] = useState(FALLBACK_DATA.header);
  const [plants, setPlants] = useState(FALLBACK_DATA.plants);
  const [stats, setStats] = useState(FALLBACK_DATA.stats);
  const [loading, setLoading] = useState(true);

  // Slider state
  const [index, setIndex] = useState(0);

  const navigate = useNavigate();

  // Intersection Observer states
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);
  const spinnerControlsArray = Array.from({ length: 6 }, () => useAnimation());

  // Fetch data from API
  useEffect(() => {
    const fetchGroupCompaniesData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/v1/content/group-companies/public`);
        const result = await res.json();
        console.log(result)

        if (result.success && result.data) {
          // Use API data with fallback
          if (result.data.header) {
            setHeader({
              title: result.data.header.title || FALLBACK_DATA.header.title,
              highlightedTitle: result.data.header.highlightedTitle || FALLBACK_DATA.header.highlightedTitle,
              description: result.data.header.description || FALLBACK_DATA.header.description,
              buttonText: result.data.header.buttonText || FALLBACK_DATA.header.buttonText,
            });
          }

          setPlants(
            result.data.plants?.length > 0
              ? result.data.plants
              : FALLBACK_DATA.plants
          );

          setStats(
            result.data.stats?.length > 0
              ? result.data.stats
              : FALLBACK_DATA.stats
          );
        }
      } catch (err) {
        console.error("Failed to fetch group companies data, using fallback:", err);
        // Fallback data is already set as initial state
      } finally {
        setLoading(false);
      }
    };

    fetchGroupCompaniesData();
  }, []);

  // Auto-slide every 4 seconds
  useEffect(() => {
    if (plants.length === 0) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % plants.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [plants.length]);

  // Intersection Observer to trigger animation when in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setInView(true);
          spinnerControlsArray.forEach((ctrl) => {
            ctrl.set({ rotate: 0 });
            ctrl.start({
              rotate: 360,
              transition: { duration: 2, ease: "easeOut" },
            });
          });
        } else {
          setInView(false);
        }
      },
      { threshold: 0.4 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [spinnerControlsArray]);

  // Get fallback image by plant id
  const getFallbackPlantImage = (id) => {
    const fallbackPlant = FALLBACK_DATA.plants.find(p => p.id === id);
    return fallbackPlant?.image || "";
  };

  // Get fallback icon by stat id
  const getFallbackStatIcon = (id) => {
    const fallbackStat = FALLBACK_DATA.stats.find(s => s.id === id);
    return fallbackStat?.icon || "";
  };

  // Loading state
  if (loading) {
    return (
      <section className="bg-gradient-to-b from-gray-50 via-white to-gray-100 py-16 md:mt-8 overflow-hidden min-h-[400px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
      </section>
    );
  }

  return (
    <section className="bg-gradient-to-b from-gray-50 via-white to-gray-100 py-16 md:mt-8 overflow-hidden" ref={sectionRef}>
      <div className="container mx-auto px-6 md:px-16 flex flex-col gap-12 md:gap-20">

        {/* Top Section: Text */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-start text-left md:max-w-6xl mx-auto md:mx-0 md:pl-0"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900 text-left md:text-left">
            {header.title}{" "}
            <span className="text-pink-700">{header.highlightedTitle}</span>
          </h2>
          <p className="text-gray-700 mt-6 text-base md:text-lg md:max-w-7xl md:text-left text-justify">
            {header.description}
          </p>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mt-8 inline-flex items-center gap-3 px-6 py-3 border border-gray-400 text-black font-medium rounded-sm backdrop-blur-md hover:bg-pink-700 hover:text-white transition-all duration-300 self-start md:self-start"
            onClick={() => navigate("/our-core")}
          >
            {header.buttonText}
            <motion.span
              initial={{ x: 0 }}
              whileHover={{ x: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <HiArrowRight size={22} />
            </motion.span>
          </motion.button>
        </motion.div>

        {/* Bottom Section: Image Slider + Stats */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-10 md:gap-16 mb-16">
          {/* Left Image Slider */}
          <div className="relative w-full md:w-[700px] h-[240px] sm:h-[320px] md:h-[450px] rounded-2xl overflow-hidden shadow-xl mx-auto">

            <AnimatePresence mode="wait">
              <motion.img
                key={plants[index]?.id}
                src={plants[index]?.image}
                alt={plants[index]?.name}
                className="absolute inset-0 w-full h-full object-cover md:object-cover rounded-2xl"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                onError={(e) => {
                  const fallbackImg = getFallbackPlantImage(plants[index]?.id);
                  if (fallbackImg) e.target.src = fallbackImg;
                }}
              />
            </AnimatePresence>

            {/* Info text overlay */}
            <div className="absolute bottom-6 left-4 text-white drop-shadow-lg mb-2">
              <h3 className="text-xl font-semibold">{plants[index]?.name}</h3>
              <p className="text-sm font-medium">{plants[index]?.company}</p>
              <div className="flex items-start gap-2 mt-1 text-sm text-gray-200 max-w-4xl">
                <FiMapPin className="mt-1" /> {plants[index]?.address}
              </div>
            </div>

            {/* Navigation Dots (Bottom Center) */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-row gap-3">
              {plants.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className={`w-3 h-3 rounded-full transition-all duration-500 ${i === index
                    ? "bg-teal-900 scale-110 shadow-[0_0_6px_rgba(59,130,246,0.8)]"
                    : "bg-white/60 hover:bg-blue-400"
                    }`}
                />
              ))}
            </div>
          </div>

          {/* Right Stats Grid */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-3 md:gap-2 lg:gap-3 text-center md:w-1/2 w-full justify-items-center"
          >
            {stats.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative w-[160px] h-[160px] sm:w-[180px] sm:h-[200px] md:w-[150px] md:h-[170px] lg:w-[175px] lg:h-[195px] xl:w-[210px] xl:h-[240px] backdrop-blur-md rounded-xl shadow-lg p-4 sm:p-5 md:p-3 lg:p-4 xl:p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center overflow-hidden"
              >
                {/* Rotating Border Circle — Responsive */}
                <motion.div
                  className="absolute top-2 sm:top-6 md:top-4 lg:top-6 xl:top-10 w-[72px] h-[72px] sm:w-[65px] sm:h-[65px] md:w-[55px] md:h-[55px] lg:w-[65px] lg:h-[65px] xl:w-[75px] xl:h-[75px] rounded-full border-4 border-t-pink-700 border-r-transparent border-b-pink-700 border-l-transparent"
                  animate={spinnerControlsArray[i]}
                  style={{ zIndex: 0 }}
                />

                <img
                  src={item.icon}
                  alt={item.label}
                  className="h-12 w-12 sm:h-14 sm:w-14 md:h-10 md:w-10 lg:h-12 lg:w-12 xl:h-14 xl:w-14 mx-auto bg-gray-300 rounded-full"
                  onError={(e) => {
                    const fallbackIcon = getFallbackStatIcon(item.id);
                    if (fallbackIcon) e.target.src = fallbackIcon;
                  }}
                />

                {/* Counter */}
                <h3 className="text-lg sm:text-xl md:text-base lg:text-lg xl:text-2xl font-bold text-slate-900 mt-2 md:mt-1 lg:mt-2 xl:mt-4 p-1 xl:p-2">
                  <Counter target={item.number} suffix={item.suffix || ""} trigger={inView} />
                </h3>

                <p className="text-xs sm:text-sm md:text-[10px] lg:text-xs xl:text-sm font-medium text-pink-700">
                  {item.label}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}