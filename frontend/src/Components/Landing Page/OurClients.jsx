import React, { useState, useRef, useEffect } from "react";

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
  // Data states
  const [header, setHeader] = useState(FALLBACK_DATA.header);
  const [logos, setLogos] = useState(FALLBACK_DATA.logos);
  const [loading, setLoading] = useState(true);

  // UI states
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef(null);

  // Fetch data from API
  useEffect(() => {
    const fetchOurClientsData = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/v1/content/our-clients/public`);
        const result = await res.json();

        if (result.success && result.data) {
          // Use API data with fallback
          if (result.data.header) {
            setHeader({
              title: result.data.header.title || FALLBACK_DATA.header.title,
              subtitle: result.data.header.subtitle || FALLBACK_DATA.header.subtitle,
              backgroundImage: result.data.header.backgroundImage || FALLBACK_DATA.header.backgroundImage,
            });
          }

          if (result.data.logos?.length > 0) {
            setLogos(result.data.logos);
          }
        }
      } catch (err) {
        console.error("Failed to fetch our clients data, using fallback:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOurClientsData();
  }, []);

  // Loading state
  if (loading) {
    return (
      <section className="relative flex flex-col justify-center items-center py-20 sm:py-24 md:py-28 min-h-[80vh] sm:min-h-screen bg-center bg-no-repeat bg-cover overflow-hidden">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col justify-center items-center py-20 sm:py-24 md:py-28 min-h-[80vh] sm:min-h-screen bg-center bg-no-repeat bg-cover overflow-hidden"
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
        className="w-full max-w-7xl mx-auto overflow-hidden cursor-pointer relative z-20"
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
                src={logo}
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