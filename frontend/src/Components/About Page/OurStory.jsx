import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { fetchCachedContent, getCachedContent } from "../../Utility/contentCache";
const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        title: "Our Story",
        description: `The Jai Hind Auto Industries mission and vision is to pursue excellence, improving the quality of life and driving sustainability based on the Spirit of Three Loves, a dedication to people, one's country, and a passion for work. We have been taking steps in our sustainability journey to improve our efforts, both in terms of scope and quality of reporting. Our employees are the bedrock of our success and we continue to focus and invest in them so that their talent and passion can constantly drive Jai Hind Group to become a stronger and more responsive organization.`,
    },
    foundingMember: {
        title: "Our Founding Member",
        description: `Since our inception in 1994, Jai Hind Auto Industries has evolved from a modest enterprise into a leading player in the automotive components industry. Our journey began with a vision to deliver high-quality products and exceptional service to our clients.
        Over the years, we have expanded our capabilities, embraced innovation, and built a reputation for reliability and excellence. We also serve the aftermarket segment in India through a strong dealer distributorship of about 650 dealers.
        Today, Jai Hind Auto Industries stands as a testament to our unwavering commitment to quality, customer satisfaction, and sustainable growth. The Group companies are accredited with QS 9000, ISO-14001, and TS Certification. We are one of the India's leading manufacturers of automotive components`,
        imageUrl: "https://ik.imagekit.io/jaihind/Leadership/oxsjq9keqazuxfts4gez.webp",
    },
    managementTeam: {
        title: "Management Team",
        subtitle: "Building a responsible and resilient value chain",
        description: `At Jai Hind Auto Industries, our commitment is to undergo a significant transformation to position ourselves as leaders in sustainable mobility. Recognising the crucial role of the value chain in this transformation, we have launched initiatives such as the --- Sustainable Supply Chain Initiative an Dealer Sustainability Initiative to ensure ethical and sustainable practices throughout our value chain.
        By collaborating closely with our suppliers and dealers, we aim to foster a culture of sustainability, driving positive change across the automotive industry.`,
        imageUrl: "https://ik.imagekit.io/jaihind/Our%20Story%20About%20/kiy34yylxtgxxdzn8u5y.webp?updatedAt=1771223607140",
    },
    visionMissionValues: [
        {
            id: 1,
            title: "Vision",
            description: "Our Vision Is To Become India's Leading Supplier Of Plastic Components With Supplies Of Plastic Parts With Cobal Standard In Terms Of Quality Delivery & Cost Using Environment Friendly Technologies In All Segments Of The Industry By The Year 2027.",
        },
        {
            id: 2,
            title: "Mission",
            description: "Our mission is to exceed customer's expectation by offering best services & products of world class quality at the most competitive prices to achieve significant continual improvement through reduction in all forms of waste and optimum use of all types of resources under safe working environment.",
        },
        {
            id: 3,
            title: "Values",
            description: "Commitment to Stakeholders, Passion for Excellence, Open Communication, Integrity & Fairness, Nurture Talent, Competency & Willingness, Respect & Humility.",
        },
    ],
    coreValues: [
        { id: 1, text: "Employee Growth" },
        { id: 2, text: "Customer Focus" },
        { id: 3, text: "Nurture Talent" },
        { id: 4, text: "Innovation" },
        { id: 5, text: "Teamwork" },
        { id: 6, text: "Integrity" },
    ],
    corePurpose: [
        { id: 1, text: "Driving innovation through engineering excellence." },
        { id: 2, text: "Delivering quality products that inspire confidence on every road." },
        { id: 3, text: "Empowering people with knowledge, skill, and creativity." },
        { id: 4, text: "Upholding integrity, transparency, and trust in every partnership." },
        { id: 5, text: "Building sustainable mobility for a cleaner and better tomorrow." },
        { id: 6, text: "Respecting people, planet, and purpose in all that we do." },
    ],
    futurePlans: [
        {
            id: 1,
            gifUrl: "https://ik.imagekit.io/jaihind/GIFS/infrastructure.gif",
            label: "Infrastructure",
            text: "Plan to Invest Rs. 90 Lacs in the Installation of EOT & De-Humidifier in New Plant of Pune.",
        },
        {
            id: 2,
            gifUrl: "https://ik.imagekit.io/jaihind/GIFS/Labs.gif",
            label: "Metallurgy Lab",
            text: "Plan to Invest Rs. 75 Lacs for the advancement of Metallurgy Lab of Pune & Pantnagar.",
        },
        {
            id: 3,
            gifUrl: "https://ik.imagekit.io/jaihind/GIFS/Machinery.gif",
            label: "Machinery",
            text: "Plan to purchase 3 machines of 450 Ton in FY 2025-26.",
        },
        {
            id: 4,
            gifUrl: "https://ik.imagekit.io/jaihind/GIFS/CNC.gif",
            label: "CNC & EDM",
            text: "Plan to Invest Rs. 200 Lacs in another VMC and EDM in 2026 for Pune Plant.",
        },
        {
            id: 5,
            gifUrl: "https://ik.imagekit.io/jaihind/GIFS/Mouding.gif",
            label: "Moulding",
            text: "Plan to Invest Rs. 900 Lacs in injection moulding machine up to 2300 T in 2025-26 for Pune Plant.",
        },
        {
            id: 6,
            gifUrl: "https://ik.imagekit.io/jaihind/GIFS/Plant.gif",
            label: "Pantnagar Plant",
            text: "Plan to Invest Rs. 320 Lacs in 550 T Injection moulding machine in FY 2025-26 for Pantnagar Plant.",
        },
    ],
    timeline: [
        { id: 1, year: "1994", text: "Raj Enterprises established in Faridabad" },
        { id: 2, year: "2001", text: "Raj Enterprises registered with General Electricals in Faridabad" },
        { id: 3, year: "2004", text: "Raj Enterprises became a Tier-1 supplier for major OEMs such as Bajaj and Honda" },
        { id: 4, year: "2008", text: "Shiv Industries established in Faridabad" },
        { id: 5, year: "2011", text: "Founded Abhinav Enterprises and Raj Industries Rudrapur" },
        { id: 6, year: "2014", text: "Wintek Industries established" },
        { id: 7, year: "2016", text: "Acquired Jai Hind Automation to cater TML Rudrapur" },
        { id: 8, year: "2017", text: "Expanded Jai Hind Curio Pune location" },
        { id: 9, year: "2018", text: "Became IATF certified in June 2018" },
        { id: 10, year: "2021", text: "Became EMS & OHSAS Certified" },
        { id: 11, year: "2023", text: "JHEV Motors registered in March 2023 at Pune location" },
        { id: 12, year: "2026", text: "Acquired Jai Hind Dharuhera location" },
    ],
};

export default function OurStory() {
    const apiUrl = `${BASE_URL}/api/v1/content/our-story/public`;
    const cachedInit = getCachedContent(apiUrl)?.data;

    // Data states
    const [header, setHeader] = useState(() => cachedInit ? {
        title: cachedInit.header?.title || FALLBACK_DATA.header.title,
        description: cachedInit.header?.description || FALLBACK_DATA.header.description,
    } : FALLBACK_DATA.header);
    const [foundingMember, setFoundingMember] = useState(() => cachedInit?.foundingMember ? {
        title: cachedInit.foundingMember.title || FALLBACK_DATA.foundingMember.title,
        description: cachedInit.foundingMember.description || FALLBACK_DATA.foundingMember.description,
        imageUrl: cachedInit.foundingMember.imageUrl || FALLBACK_DATA.foundingMember.imageUrl,
    } : FALLBACK_DATA.foundingMember);
    const [managementTeam, setManagementTeam] = useState(() => cachedInit?.managementTeam ? {
        title: cachedInit.managementTeam.title || FALLBACK_DATA.managementTeam.title,
        subtitle: cachedInit.managementTeam.subtitle || FALLBACK_DATA.managementTeam.subtitle,
        description: cachedInit.managementTeam.description || FALLBACK_DATA.managementTeam.description,
        imageUrl: cachedInit.managementTeam.imageUrl || FALLBACK_DATA.managementTeam.imageUrl,
    } : FALLBACK_DATA.managementTeam);
    const [visionMissionValues, setVisionMissionValues] = useState(() => cachedInit?.visionMissionValues?.length > 0 ? cachedInit.visionMissionValues : FALLBACK_DATA.visionMissionValues);
    const [coreValues, setCoreValues] = useState(() => cachedInit?.coreValues?.length > 0 ? cachedInit.coreValues : FALLBACK_DATA.coreValues);
    const [corePurpose, setCorePurpose] = useState(() => cachedInit?.corePurpose?.length > 0 ? cachedInit.corePurpose : FALLBACK_DATA.corePurpose);
    const [futurePlans, setFuturePlans] = useState(() => cachedInit?.futurePlans?.length > 0 ? cachedInit.futurePlans : FALLBACK_DATA.futurePlans);
    const [timeline, setTimeline] = useState(() => cachedInit?.timeline?.length > 0 ? cachedInit.timeline : FALLBACK_DATA.timeline);
    const [loading, setLoading] = useState(() => !cachedInit);

    // Timeline slider state
    const [activeIndex, setActiveIndex] = useState(0);
    const intervalRef = useRef(null);

    // Set page title
    useEffect(() => {
        document.title = "Our Story | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API (cached across route changes)
    useEffect(() => {
        let active = true;
        fetchCachedContent(apiUrl).then((data) => {
            if (!active) return;
            if (data) {
                setHeader({
                    title: data.header?.title || FALLBACK_DATA.header.title,
                    description: data.header?.description || FALLBACK_DATA.header.description,
                });
                if (data.foundingMember) {
                    setFoundingMember({
                        title: data.foundingMember.title || FALLBACK_DATA.foundingMember.title,
                        description: data.foundingMember.description || FALLBACK_DATA.foundingMember.description,
                        imageUrl: data.foundingMember.imageUrl || FALLBACK_DATA.foundingMember.imageUrl,
                    });
                }
                if (data.managementTeam) {
                    setManagementTeam({
                        title: data.managementTeam.title || FALLBACK_DATA.managementTeam.title,
                        subtitle: data.managementTeam.subtitle || FALLBACK_DATA.managementTeam.subtitle,
                        description: data.managementTeam.description || FALLBACK_DATA.managementTeam.description,
                        imageUrl: data.managementTeam.imageUrl || FALLBACK_DATA.managementTeam.imageUrl,
                    });
                }
                setVisionMissionValues(data.visionMissionValues?.length > 0 ? data.visionMissionValues : FALLBACK_DATA.visionMissionValues);
                setCoreValues(data.coreValues?.length > 0 ? data.coreValues : FALLBACK_DATA.coreValues);
                setCorePurpose(data.corePurpose?.length > 0 ? data.corePurpose : FALLBACK_DATA.corePurpose);
                setFuturePlans(data.futurePlans?.length > 0 ? data.futurePlans : FALLBACK_DATA.futurePlans);
                setTimeline(data.timeline?.length > 0 ? data.timeline : FALLBACK_DATA.timeline);
            }
            setLoading(false);
        });
        return () => { active = false; };
    }, [apiUrl]);

    // Auto-play timeline
    const startAutoPlay = useCallback(() => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % timeline.length);
        }, 4000);
    }, [timeline.length]);

    useEffect(() => {
        if (timeline.length === 0) return;
        startAutoPlay();
        return () => clearInterval(intervalRef.current);
    }, [startAutoPlay, timeline.length]);

    const goTo = (i) => {
        setActiveIndex(i);
        startAutoPlay();
    };

    // Loading state
    if (loading) {
        return (
            <section className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </section>
        );
    }

    return (
        <section className="relative w-full overflow-hidden rounded-xl bg-white py-10 px-6">
            {/* Header Section */}
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900">
                {header.title}
            </h2>

            <p className="text-justify max-w-full p-2 text-gray-700 leading-relaxed">
                {header.description.includes("Jai Hind Auto Industries") ? (
                    <>
                        <span className="font-semibold text-pink-700">The Jai Hind Auto Industries </span>
                        {header.description.replace(/^The Jai Hind Auto Industries\s*/i, "")}
                    </>
                ) : (
                    header.description
                )}
            </p>

            <div className="border-gray-300 border-b mt-4 rounded-full" />

            {/* Founding Member Section */}
            <div className="container pt-16 mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                <p className="text-gray-700 text-base text-justify leading-relaxed">
                    <span className="text-3xl text-gray-800 font-bold">{foundingMember.title}</span>
                    <br /><br />
                    {foundingMember.description.split('\n\n').map((paragraph, idx) => (
                        <React.Fragment key={idx}>
                            {paragraph.includes("Jai Hind Auto Industries") ? (
                                <>
                                    {paragraph.split("Jai Hind Auto Industries").map((part, pIdx, arr) => (
                                        <React.Fragment key={pIdx}>
                                            {part}
                                            {pIdx < arr.length - 1 && (
                                                <span className="text-pink-700 font-semibold">Jai Hind Auto Industries</span>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </>
                            ) : (
                                paragraph
                            )}
                            {idx < foundingMember.description.split('\n\n').length - 1 && <><br /><br /></>}
                        </React.Fragment>
                    ))}
                </p>

                <motion.img
                    src={foundingMember.imageUrl}
                    alt="Company Ground"
                    className="w-full aspect-[4/5] max-h-[540px] object-cover rounded-2xl shadow-xl border border-gray-300"
                    initial={{ opacity: 0, x: 80 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    onError={(e) => {
                        e.target.src = FALLBACK_DATA.foundingMember.imageUrl;
                    }}
                />
            </div>

            <div className="border-b-4 border-gray-500 mt-16 rounded-full" />

            {/* Management Team Section */}
            <section className="relative mt-4 py-7 overflow-hidden">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-800 flex items-center gap-2">
                    {managementTeam.title}
                </h2>

                <div className="mx-auto py-16 flex flex-col-reverse lg:flex-row-reverse gap-10 items-center">
                    {/* Left Side – Value Chain Text */}
                    <motion.div
                        initial={{ opacity: 0, x: -60 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="w-full lg:w-1/2 flex flex-col justify-center"
                    >
                        <h2 className="text-3xl font-bold text-gray-800 mb-6 leading-snug">
                            {managementTeam.subtitle}
                        </h2>
                        <p className="text-gray-700 text-base text-justify p-1 whitespace-pre-line">
                            {managementTeam.description.includes("Jai Hind Auto Industries") ? (
                                <>
                                    At <span className="text-pink-700 font-semibold">Jai Hind Auto Industries</span>,
                                    {managementTeam.description.replace(/^At Jai Hind Auto Industries,?\s*/i, "")}
                                </>
                            ) : (
                                managementTeam.description
                            )}
                        </p>
                    </motion.div>

                    {/* Right Side – Management Team Image */}
                    <div className="relative w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-gray-200">
                        <img
                            src={managementTeam.imageUrl}
                            alt="Management Team"
                            className="w-full h-[490px] object-fill transition-transform duration-700"
                            onError={(e) => {
                                e.target.src = FALLBACK_DATA.managementTeam.imageUrl;
                            }}
                        />
                    </div>
                </div>
            </section>

            <div className="border-b-4 border-gray-500 rounded-full mb-20" />

            {/* Vision, Mission, Values */}
            <section className="relative py-20 overflow-hidden rounded-lg bg-gray-50">
                <div className="max-w-7xl mx-auto px-6 md:px-12">
                    {/* Section Heading */}
                    <motion.h2
                        initial={{ opacity: 0, y: -30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-3xl md:text-4xl font-semibold text-center text-slate-800 mb-16"
                    >
                        Vision, Mission & Values
                    </motion.h2>

                    {/* Vision, Mission, Values Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {visionMissionValues.map((item, index) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: index * 0.2 }}
                                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-8 border-t-4 border-pink-700"
                            >
                                <h3 className="text-2xl font-semibold text-pink-700 mb-4 text-center">
                                    {item.title}
                                </h3>
                                <p className="text-gray-700 text-justify leading-relaxed">
                                    {item.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Core Values & Purpose */}
                    <div className="flex flex-col md:flex-row items-stretch justify-center gap-10 mt-20">
                        {/* Core Values */}
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                            className="bg-white border border-gray-200 rounded-2xl p-8 md:w-1/2 shadow-md"
                        >
                            <h4 className="text-2xl font-semibold text-slate-700 mb-6 text-left">
                                Core Values
                            </h4>
                            <ul className="text-gray-700 space-y-3 leading-relaxed text-base text-left list-disc list-inside marker:text-pink-700">
                                {coreValues.map((value) => (
                                    <li key={value.id}>{value.text}</li>
                                ))}
                            </ul>
                        </motion.div>

                        {/* Vertical Divider (only visible on desktop) */}
                        <div className="hidden md:block w-[4px] h-100 bg-gray-600 rounded-full"></div>

                        {/* Core Purpose */}
                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                            className="bg-white border border-gray-200 rounded-2xl p-8 md:w-1/2 shadow-md"
                        >
                            <h4 className="text-2xl font-semibold text-slate-700 mb-6 text-left">
                                Core Purpose
                            </h4>
                            <ul className="text-gray-700 space-y-3 leading-relaxed text-base text-left list-disc list-inside marker:text-pink-700">
                                {corePurpose.map((purpose) => (
                                    <li key={purpose.id}>{purpose.text}</li>
                                ))}
                            </ul>
                        </motion.div>
                    </div>
                </div>
            </section>

            <div className="border-b-4 border-gray-500 rounded-full mt-16 mb-16" />

            {/* Future Investment Plans Section */}
            <section className="relative py-20 rounded-3xl mt-10 overflow-hidden bg-gradient-to-br from-white via-blue-50 to-gray-100">
                {/* Ambient blobs */}
                <div className="absolute top-0 left-1/4 w-80 h-80 rounded-full bg-pink-300 opacity-20 blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-pink-400 opacity-15 blur-3xl pointer-events-none" />
                <div className="absolute top-1/2 left-0 w-48 h-48 rounded-full bg-pink-200 opacity-20 blur-2xl pointer-events-none" />
                <div className="absolute top-10 right-0 w-56 h-56 rounded-full bg-pink-200 opacity-20 blur-3xl pointer-events-none" />

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-14 px-6"
                >
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-800">
                        Future Investment Plans
                    </h2>
                    <p className="text-pink-600 mt-2 text-sm tracking-wide font-medium">
                        Strategic investments powering tomorrow's growth
                    </p>
                </motion.div>

                {/* Cards Grid */}
                <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 px-6">
                    {futurePlans.map((plan, index) => (
                        <motion.div
                            key={plan.id}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            whileHover={{ scale: 1.03, y: -4 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="group relative flex flex-col items-center gap-5 rounded-2xl p-6 text-center
                                       backdrop-blur-xl bg-white/60 border border-white/80
                                       shadow-md shadow-blue-100 hover:shadow-xl hover:shadow-pink-200
                                       hover:border-pink-300/60 transition-all duration-300 overflow-hidden"
                        >
                            {/* Hover glow overlay */}
                            <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-blue-100/50 via-white/10 to-pink-100/40 pointer-events-none" />

                            {/* GIF */}
                            <div className="w-12 h-12 rounded-xl overflow-hidden ring-2 ring-blue-100 group-hover:ring-pink-400 transition-all duration-300 flex-shrink-0 shadow-sm">
                                <img
                                    src={plan.gifUrl}
                                    alt={plan.label}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        const fallbackPlan = FALLBACK_DATA.futurePlans.find(p => p.id === plan.id);
                                        if (fallbackPlan) e.target.src = fallbackPlan.gifUrl;
                                    }}
                                />
                            </div>

                            {/* Label badge */}
                            <span className="text-xs font-semibold uppercase tracking-widest text-pink-600 bg-pink-50 border border-pink-200 px-3 py-1 rounded-full">
                                {plan.label}
                            </span>

                            {/* Text */}
                            <p className="text-gray-600 text-sm leading-relaxed">
                                {plan.text}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </section>

            <div className="border-b-4 border-gray-500 rounded-full mt-16" />

            {/* History Section */}
            <div className="container mx-auto px-6 py-16 relative overflow-hidden">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="mb-10"
                >
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
                        Our Journey Through Time
                    </h2>
                    <p className="text-gray-500 mt-2 text-sm tracking-wide">
                        Three decades of growth, innovation &amp; excellence
                    </p>
                </motion.div>

                <section className="w-full">
                    {/* Year Pills + Nav */}
                    <div className="flex items-center gap-2 mb-8 w-full">
                        <div className="flex overflow-x-auto overflow-y-hidden items-center justify-center no-scrollbar gap-2 w-full px-1">
                            {timeline.map((item, i) => (
                                <motion.button
                                    key={item.id || item.year}
                                    onClick={() => goTo(i)}
                                    whileHover={{ scale: 1.05 }}
                                    className={`cursor-pointer px-4 py-1.5 text-sm font-semibold rounded-full transition-all duration-300 whitespace-nowrap flex-shrink-0 ${i === activeIndex
                                        ? "bg-pink-700 text-white shadow-md shadow-pink-200"
                                        : "hidden sm:inline-flex bg-white text-gray-500 border border-gray-200 hover:border-pink-300 hover:text-pink-600"
                                        }`}
                                >
                                    {item.year}
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* Content Card */}
                    {timeline.length > 0 && (
                        <motion.div
                            key={activeIndex}
                            initial={{ opacity: 0, y: 24, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                            className="relative overflow-hidden bg-gradient-to-br from-white via-pink-50 to-white border border-pink-100 rounded-2xl shadow-lg p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center"
                        >
                            {/* Decorative background circle */}
                            <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-pink-100 opacity-30 pointer-events-none" />

                            {/* Year Badge */}
                            <div className="flex-shrink-0 w-16 h-16 md:w-24 md:h-24 rounded-2xl bg-pink-700 flex flex-col items-center justify-center shadow-lg shadow-pink-200">
                                <span className="text-pink-200 text-[12px] font-semibold uppercase tracking-widest mb-1">Year</span>
                                <span className="text-white text-xl md:text-2xl font-bold leading-none">
                                    {timeline[activeIndex]?.year}
                                </span>
                            </div>

                            {/* Vertical divider (desktop) */}
                            <div className="hidden md:block w-px h-16 bg-pink-200 flex-shrink-0" />

                            {/* Milestone Text */}
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="w-2 h-2 rounded-full bg-pink-600 animate-pulse" />
                                    <span className="text-pink-600 text-xs font-semibold uppercase tracking-widest">Milestone</span>
                                </div>
                                <p className="text-gray-700 text-base md:text-lg leading-relaxed">
                                    {timeline[activeIndex]?.text}
                                </p>
                            </div>
                        </motion.div>
                    )}
                </section>
            </div>
        </section>
    );
}