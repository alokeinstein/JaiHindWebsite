import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import TejuEntryCard from "../LeadershipJourney/TejuEntryCard";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    header: {
        title: "Management & Leadership",
    },
    mainLeaders: [
        {
            id: 1,
            name: "Mr. Puran Singh Baghel",
            role: "Chairman",
            description: `The Jai Hind Group's mission and vision is to pursue excellence, improving the quality of life and driving sustainability based on the Spirit of Three Loves — a dedication to people, one's country, and a passion for work. We have been taking steps in our sustainability journey to improve our efforts, both in terms of scope and quality of reporting.
            The ACMA–UNIDO initiative continues to support our mission, stepping up our approach towards safety, health, and a joyful workplace to promote employees' physical, emotional, and social well-being. We aspire to become essential to every stakeholder by contributing to a better tomorrow.`,
            imageUrl: "https://ik.imagekit.io/jaihind/Leadership/oxsjq9keqazuxfts4gez.webp",
            layoutDirection: "left",
        },
        {
            id: 2,
            name: "Mr. Chetan Baghel",
            role: "Chief Managing Director",
            description: `Our leadership team believes in empowering every individual with innovation, integrity, and a commitment to sustainable growth. With decades of combined experience, they lead by example — nurturing collaboration and driving meaningful progress across all verticals of our business.
            Our employees are the bedrock of our success and we continue to focus and invest in them so that their talent and passion can constantly drive Jai Hind Group to become a stronger and more responsive organization.`,
            imageUrl: "https://ik.imagekit.io/jaihind/Leadership/fi52jh83okq5qmlkxwth.webp",
            layoutDirection: "right",
        },
        {
            id: 3,
            name: "Mr. Tej Ram Singh Baghel",
            role: "Managing Director",
            description: `At Jai Hind Group, our visionaries believe that progress is rooted in people, purpose, and precision. Their dedication to ethical leadership, operational excellence, and continuous innovation keeps us aligned with the ever-evolving needs of the automotive industry. Through their strategic foresight and unwavering commitment, they inspire us to reach new heights while staying true to our core values.
            Their leadership not only shapes our business strategies but also fosters a culture of integrity, collaboration, and sustainability, ensuring that Jai Hind Group remains a trusted name in the industry for years to come.`,
            imageUrl: "https://ik.imagekit.io/jaihind/Leadership/rqysek1scj9bjnoj4m8p.png",
            layoutDirection: "left",
        },
    ],
    coreManagement: {
        title: "Core Management",
        team: [
            { id: 1, name: "Mr. Manoj Kumar", role: "Senior DGM", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/jz0ttogvf0w4cw9ssa89.webp" },
            { id: 2, name: "Mr. BalKrishna Yadav", role: "Assistant Manager QA", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/i7yuecopb6io812upgol.webp" },
            { id: 3, name: "Mr. Vikram Pal", role: "Deputy Manager NPD", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/sng6krzgojuezsvaqyxn.webp" },
            { id: 4, name: "Mr. Mohan Paneru", role: "Deputy Manager PPC", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/sb9geyfennl10fdiyhch.webp" },
            { id: 5, name: "Mr. Jagdish Pathak", role: "Deputy Manager Dispatch", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/cbv1nymoap7ik5qeny2t.webp" },
            { id: 6, name: "Mr. Sunil Sharma", role: "Deputy Manager HR", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/ooy4ziqotsnvl33rxl1j.webp" },
            { id: 7, name: "Mr. Shashi Kapoor", role: "Deputy Manager Store & Purchase", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/ge6zrnrsvyqeoymcs0wz.webp" },
            { id: 8, name: "Mr. Umesh Pal", role: "Assistant Manager Tool Room", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/p7fy9l2pgiwgimdtcxf8.webp" },
            { id: 9, name: "Mr. Ramesh Ch. Joshi", role: "Assistant Manager Accounts", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/a1vwfoxkxyrixmg7fhus.webp" },
            { id: 10, name: "Mr. Avinash Tiwari", role: "Assistant Manager Production", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/rhpcfj3ydfoesx0lauvy.webp" },
            { id: 11, name: "Mr. Subhash Gangwar", role: "Assistant Manager Maintenance", imageUrl: "https://ik.imagekit.io/jaihind/Leadership/Subhash_Gangwar.webp" },
        ],
    },
};

export default function Leadership() {
    // Data states
    const [header, setHeader] = useState(FALLBACK_DATA.header);
    const [mainLeaders, setMainLeaders] = useState(FALLBACK_DATA.mainLeaders);
    const [coreManagement, setCoreManagement] = useState(FALLBACK_DATA.coreManagement);
    const [loading, setLoading] = useState(true);

    // Set page title
    useEffect(() => {
        document.title = "Our Leadership | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchLeadershipData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/leadership/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Use API data with fallback for each field
                    setHeader({
                        title: result.data.header?.title || FALLBACK_DATA.header.title,
                    });

                    setMainLeaders(
                        result.data.mainLeaders?.length > 0
                            ? result.data.mainLeaders
                            : FALLBACK_DATA.mainLeaders
                    );

                    setCoreManagement({
                        title: result.data.coreManagement?.title || FALLBACK_DATA.coreManagement.title,
                        team: result.data.coreManagement?.team?.length > 0
                            ? result.data.coreManagement.team
                            : FALLBACK_DATA.coreManagement.team,
                    });
                }
            } catch (err) {
                console.error("Failed to fetch leadership data, using fallback:", err);
                // Fallback data is already set as initial state
            } finally {
                setLoading(false);
            }
        };

        fetchLeadershipData();
    }, []);

    // Loading state
    if (loading) {
        return (
            <section className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </section>
        );
    }

    return (
        <section className="w-full">
            {/* Section Heading */}
            <motion.div
                initial={{ opacity: 0, y: -40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-left md:text-left pb-4"
            >
                <h2 className="text-4xl font-semibold text-slate-800">
                    {header.title}
                </h2>
            </motion.div>

            {/* Main Leaders Sections */}
            {mainLeaders.map((leader, index) => {
                const isManagingDirector =
                    leader.id === 3 ||
                    /managing director/i.test(leader.role || "") && !/chief/i.test(leader.role || "") ||
                    /tej(?:u|\s+ram)/i.test(leader.name || "");

                return (
                <div key={leader.id}>
                    {/* Leader Section */}
                    <div
                        className={`flex flex-col ${leader.layoutDirection === "right" ? "lg:flex-row-reverse" : "lg:flex-row"
                            } items-center ${index === 0 ? "gap-12 py-4" : "justify-between gap-12 px-6 md:px-20 py-12"}`}
                    >
                        {/* Text */}
                        <motion.div
                            initial={{ opacity: 0, x: leader.layoutDirection === "left" ? 40 : -40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                            className="lg:w-3/5"
                        >
                            <p className="text-2xl font-semibold text-slate-800 mb-1">
                                {leader.name}
                            </p>
                            <h3 className="text-xl text-pink-700 mb-2">
                                {leader.role}
                            </h3>
                            <p className="text-gray-700 leading-relaxed text-justify pl-1 whitespace-pre-line">
                                {leader.description}
                            </p>
                        </motion.div>

                        {/* Image */}
                        <motion.div
                            initial={{ opacity: 0, x: leader.layoutDirection === "right" ? -40 : 40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
                            className={`lg:w-1/2 flex ${index === 0 ? "justify-around" : "justify-center"}`}
                        >
                            {isManagingDirector ? (
                                <TejuEntryCard
                                    src={leader.imageUrl}
                                    alt={leader.name}
                                    className="w-full lg:w-full"
                                    onError={(e) => {
                                        const fallbackLeader = FALLBACK_DATA.mainLeaders.find(l => l.id === leader.id);
                                        if (fallbackLeader) {
                                            e.target.src = fallbackLeader.imageUrl;
                                        }
                                    }}
                                />
                            ) : (
                                <img
                                    src={leader.imageUrl}
                                    alt={leader.name}
                                    className={`rounded-2xl shadow-lg ${index === 2 ? "w-full lg:w-full" : "w-full lg:w-4/5"} object-contain`}
                                    onError={(e) => {
                                        // Fallback image on error
                                        const fallbackLeader = FALLBACK_DATA.mainLeaders.find(l => l.id === leader.id);
                                        if (fallbackLeader) {
                                            e.target.src = fallbackLeader.imageUrl;
                                        }
                                    }}
                                />
                            )}
                        </motion.div>
                    </div>

                    {/* Divider */}
                    <div className="h-1 w-full mt-12 mb-12 bg-slate-800 mx-0 md:mx-auto rounded-full" />
                </div>
                );
            })}

            {/* Core Management Section */}
            <div className="px-6 text-left">
                <motion.h3
                    initial={{ opacity: 0, y: -20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-3xl font-semibold text-gray-800 mb-12"
                >
                    {coreManagement.title}
                </motion.h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {coreManagement.team.map((member, index) => (
                        <motion.div
                            key={member.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className="p-6 text-center"
                        >
                            <div className="relative w-full max-w-64 aspect-square mx-auto mb-4">
                                <img
                                    src={member.imageUrl}
                                    alt={member.name}
                                    className="w-full h-full rounded-full bg-white p-2 object-contain"
                                    onError={(e) => {
                                        // Fallback image on error
                                        const fallbackMember = FALLBACK_DATA.coreManagement.team.find(t => t.id === member.id);
                                        if (fallbackMember) {
                                            e.target.src = fallbackMember.imageUrl;
                                        }
                                    }}
                                />
                            </div>

                            <h4 className="text-lg font-semibold text-slate-800">
                                {member.name}
                            </h4>
                            <p className="text-pink-700">
                                {member.role}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}