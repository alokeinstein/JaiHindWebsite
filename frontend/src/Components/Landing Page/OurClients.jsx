import React, { useState, useRef, useEffect } from "react";

import { fetchCachedContent, getCachedContent } from "../../Utility/contentCache";
const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
  header: {
    title: "Our Nationwide & Global Customers",
    subtitle: "Trusted by leading organizations across continents.",
    backgroundImage: "https://ik.imagekit.io/jaihind/Clients/ghcbaoarxntzi0v6xuqy.webp",
  },
  logos: [
    "https://ik.imagekit.io/jaihind/Clients/v8xmlhia45uydlkihycp.webp?updatedAt=1771221170073",
    "https://ik.imagekit.io/jaihind/Clients/rullz1j0fz6882hpnlkb.webp?updatedAt=1771221150996",
    "https://ik.imagekit.io/jaihind/Clients/zbcjs5cihxwh2pinqhix.webp?updatedAt=1771221126508",
    "https://ik.imagekit.io/jaihind/Clients/b69fj3mj1l6j0uezwarw.webp?updatedAt=1771221107372",
    "https://ik.imagekit.io/jaihind/Clients/v6afsrbc6g2qagqcsppu.webp?updatedAt=1771221068646",
    "https://ik.imagekit.io/jaihind/Clients/pqp5wo7tic2rzbyggmp0.webp?updatedAt=1771221052360",
    "https://ik.imagekit.io/jaihind/Clients/sshwattz1yhdzy8isy92.webp?updatedAt=1771221036662",
    "https://ik.imagekit.io/jaihind/Clients/q9jvrkmuj31wznojpz1x.webp?updatedAt=1771221015803",
    "https://ik.imagekit.io/jaihind/Clients/yt92mvk8ab16ew3pfozl.webp?updatedAt=1771220998322",
    "https://ik.imagekit.io/jaihind/Clients/d9su2349i2bdzzvfvk1s.webp?updatedAt=1771220979091",
    "https://ik.imagekit.io/jaihind/Clients/yy862szf8wr56rfbk92x.webp?updatedAt=1771221084860",
  ],
};

const OurClient = () => {
  const apiUrl = `${BASE_URL}/api/v1/content/our-clients/public`;
  const cachedInit = getCachedContent(apiUrl)?.data;

  // Data states
  const [header, setHeader] = useState(() => cachedInit?.header ? {
    title: cachedInit.header.title || FALLBACK_DATA.header.title,
    subtitle: cachedInit.header.subtitle || FALLBACK_DATA.header.subtitle,
    backgroundImage: cachedInit.header.backgroundImage || FALLBACK_DATA.header.backgroundImage,
  } : FALLBACK_DATA.header);
  const [logos, setLogos] = useState(() => cachedInit?.logos?.length > 0 ? cachedInit.logos : FALLBACK_DATA.logos);
  const [loading, setLoading] = useState(() => !cachedInit);

  // UI states
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef(null);

  // Fetch data from API (cached across route changes)
  useEffect(() => {
    let active = true;
    fetchCachedContent(apiUrl).then((data) => {
      if (!active) return;
      if (data) {
        if (data.header) {
          setHeader({
            title: data.header.title || FALLBACK_DATA.header.title,
            subtitle: data.header.subtitle || FALLBACK_DATA.header.subtitle,
            backgroundImage: data.header.backgroundImage || FALLBACK_DATA.header.backgroundImage,
          });
        }
        if (data.logos?.length > 0) setLogos(data.logos);
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, [apiUrl]);

  // Loading state
  if (loading) {
    return (
      <section className="relative flex flex-col justify-center items-center isolate py-20 px-6 bg-center bg-no-repeat bg-cover overflow-hidden">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col justify-center items-center isolate py-20 px-6 bg-center bg-no-repeat bg-cover overflow-hidden"
      style={{
        backgroundImage: `url('${header.backgroundImage}')`,
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-[12px] -z-10" />

      {/* Section Heading */}
      <div className="text-center mb-14 relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold text-gray-800">
          {header.title}
        </h2>
        <p className="text-gray-600 mt-3 text-lg font-semibold max-w-2xl mx-auto">
          {header.subtitle}
        </p>
      </div>

      {/* Auto-scrolling Logo Slider */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
      <div
        className="w-full max-w-7xl mx-auto overflow-x-auto cursor-pointer relative z-20"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className="flex gap-12 items-center"
          style={{
            width: "max-content",
            animation: "marquee 40s linear infinite",
            animationPlayState: paused ? "paused" : "running",
          }}
        >
          {[...logos, ...logos].map((logo, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-44 sm:w-52 h-28 flex items-center justify-center p-3 bg-transparent"
            >
              <img
                loading="lazy" src={logo}
                alt={`Client ${i % logos.length + 1}`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurClient;