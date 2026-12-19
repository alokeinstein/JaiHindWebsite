import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { FaEnvelopeOpenText, FaUserTie, FaTimes, FaBriefcase } from "react-icons/fa";
import Header from "./Header";
import Footer from "./Footer";
import emailjs from "@emailjs/browser";
import { uploadResumeToCloudinary } from "../Utility/UploadResume";

const BASE_URL = import.meta.env.VITE_BASE_URL;

// Fallback data in case API fails
const FALLBACK_DATA = {
    lifeSection: {
        title: "Life @ Jai Hind Auto Tech Industries",
        paragraphOne: `At Jai Hind Auto Tech Industries, we believe our people are the cornerstone of our success. Our culture fosters innovation, teamwork, and a relentless pursuit of excellence. Every day brings new challenges, learning opportunities, and a sense of pride in shaping the future of automotive technology.`,
        paragraphTwo: `We encourage a work environment where creativity thrives, achievements are celebrated, and every employee feels empowered to grow personally and professionally.`,
        imageUrl: "https://ik.imagekit.io/jaihind/Careers/tt7tbylfil9gkdf9xawu.webp",
    },
    infoSection: {
        title: "Careers at Jai Hind Auto Tech Industries",
        paragraphOne: `The career opportunities at Jai Hind Auto Tech Industries are diverse and dynamic. We are always eager to meet energetic and talented professionals who wish to contribute to our growth. If you don't see a position that matches your profile, kindly share your CV with us.`,
        paragraphTwo: `We believe in continuous learning and growth. Join our team to be a part of a forward-looking organization that values innovation, quality, and people.`,
        hrEmail: "hr@jaihindautotech.com",
    },
    openings: [
        { id: 1, title: "Plant Head", department: "Operation", location: "Pune", experience: "15+ Years" },
        { id: 2, title: "Designer", department: "NPD", location: "Pantnagar, Uttarakhand", experience: "2-5 years" },
        { id: 3, title: "HOD", department: "HR", location: "Pune", experience: "10+ years" },
    ],
};

export default function CareersPage() {
    // Data states
    const [lifeSection, setLifeSection] = useState(FALLBACK_DATA.lifeSection);
    const [infoSection, setInfoSection] = useState(FALLBACK_DATA.infoSection);
    const [openings, setOpenings] = useState(FALLBACK_DATA.openings);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // React Hook Form
    const { register, handleSubmit, reset } = useForm();

    // Set page title
    useEffect(() => {
        document.title = "Careers | Jai Hind Auto Industries";
    }, []);

    // Fetch data from API
    useEffect(() => {
        const fetchCareersData = async () => {
            try {
                const res = await fetch(`${BASE_URL}/api/v1/content/careers/public`);
                const result = await res.json();

                if (result.success && result.data) {
                    // Use API data with fallback for each field
                    if (result.data.lifeSection) {
                        setLifeSection({
                            title: result.data.lifeSection.title || FALLBACK_DATA.lifeSection.title,
                            paragraphOne: result.data.lifeSection.paragraphOne || FALLBACK_DATA.lifeSection.paragraphOne,
                            paragraphTwo: result.data.lifeSection.paragraphTwo || FALLBACK_DATA.lifeSection.paragraphTwo,
                            imageUrl: result.data.lifeSection.imageUrl || FALLBACK_DATA.lifeSection.imageUrl,
                        });
                    }

                    if (result.data.infoSection) {
                        setInfoSection({
                            title: result.data.infoSection.title || FALLBACK_DATA.infoSection.title,
                            paragraphOne: result.data.infoSection.paragraphOne || FALLBACK_DATA.infoSection.paragraphOne,
                            paragraphTwo: result.data.infoSection.paragraphTwo || FALLBACK_DATA.infoSection.paragraphTwo,
                            hrEmail: result.data.infoSection.hrEmail || FALLBACK_DATA.infoSection.hrEmail,
                        });
                    }

                    setOpenings(
                        result.data.openings?.length > 0
                            ? result.data.openings
                            : FALLBACK_DATA.openings
                    );
                }
            } catch (err) {
                console.error("Failed to fetch careers data, using fallback:", err);
                // Fallback data is already set as initial state
            } finally {
                setLoading(false);
            }
        };

        fetchCareersData();
    }, []);

    const handleOpenModal = (job) => {
        setSelectedJob(job);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        reset();
        setIsModalOpen(false);
        setSelectedJob(null);
    };

    const onSubmit = async (data) => {
        if (!data.resume || !data.resume[0]) {
            alert("Please upload your resume.");
            return;
        }

        try {
            setSubmitting(true);

            const resumeFile = data.resume[0];

            // FormData banao — file ke saath
            const formData = new FormData();
            formData.append("jobId", selectedJob.id);
            formData.append("jobTitle", selectedJob.title);
            formData.append("name", data.name);
            formData.append("email", data.email);
            formData.append("message", data.message || "");
            formData.append("resume", resumeFile);

            // API call — DB + ImageKit upload
            const res = await fetch(`${BASE_URL}/api/v1/content/careers/applications`, {
                method: "POST",
                body: formData,
            });

            const result = await res.json();

            if (!result.success) {
                throw new Error(result.message);
            }

            const resumeUrl = result.data.resumeUrl;

            // EmailJS — HR notification
            await emailjs.send(
                import.meta.env.VITE_EMAILJS_SERVICE_ID,
                import.meta.env.VITE_EMAILJS_CAREERS_TEMPLATE_1,  // HR notification template
                {
                    name: data.name,
                    email: data.email,
                    message: data.message || "—",
                    job_title: selectedJob.title,
                    time: new Date().toLocaleString(),
                    resume: resumeUrl,
                },
                import.meta.env.VITE_EMAILJS_PUBLIC_KEY
            );

            // EmailJS — User confirmation
            await emailjs.send(
                import.meta.env.VITE_EMAILJS_SERVICE_ID,
                import.meta.env.VITE_EMAILJS_CAREERS_TEMPLATE_2,   // User confirmation template
                {
                    name: data.name,
                    email: data.email,
                    job_title: selectedJob.title,
                    time: new Date().toLocaleString(),
                    resume: resumeUrl,
                },
                import.meta.env.VITE_EMAILJS_PUBLIC_KEY
            );

            alert("Application submitted successfully!");
            handleCloseModal();

        } catch (error) {
            console.error("Submit error:", error);
            alert("Failed to submit application. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div>
                <Header />
                <div className="min-h-screen flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div>
            <Header />
            <div className="min-h-screen flex flex-col items-center justify-center">

                {/* Life @ JHAI Section */}
                <motion.section
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="w-full max-w-8xl flex flex-col-reverse md:flex-row items-center justify-between gap-10 mt-20 mb-16 p-8 md:p-20 bg-gradient-to-b from-blue-50 via-white to-blue-50"
                >
                    <div className="flex-1 items-start">
                        <h2 className="text-4xl font-bold text-blue-950 mb-6">
                            {lifeSection.title}
                        </h2>
                        <p className="text-gray-700 leading-relaxed text-lg text-justify mb-6">
                            {lifeSection.paragraphOne.includes("Jai Hind Auto Tech Industries") ? (
                                <>
                                    At <span className="text-pink-700 font-semibold">Jai Hind Auto Tech Industries</span>,
                                    {lifeSection.paragraphOne.replace(/^At Jai Hind Auto Tech Industries,?\s*/i, "")}
                                </>
                            ) : (
                                lifeSection.paragraphOne
                            )}
                        </p>
                        <p className="text-gray-700 leading-relaxed text-justify text-lg">
                            {lifeSection.paragraphTwo}
                        </p>
                    </div>
                    <motion.div whileHover={{ scale: 1.03 }} transition={{ duration: 0.5 }} className="flex-1">
                        <img
                            src={lifeSection.imageUrl}
                            alt="Life at Jai Hind Auto"
                            className="max-w-sm md:max-w-4xl h-full md:h-96 rounded-2xl shadow-lg md:object-cover object-contain"
                            onError={(e) => {
                                e.target.src = FALLBACK_DATA.lifeSection.imageUrl;
                            }}
                        />
                    </motion.div>
                </motion.section>

                {/* Openings Table */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="w-full max-w-7xl bg-white shadow-2xl rounded-2xl overflow-hidden mb-16 p-4 md:p-0"
                >
                    <div className="bg-slate-800 text-white py-4 px-6 text-xl font-semibold flex items-center gap-2">
                        <FaEnvelopeOpenText className="text-white" /> Current Openings
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-200 text-slate-900">
                                    <th className="py-3 px-6 font-semibold">Position</th>
                                    <th className="py-3 px-6 font-semibold">Department</th>
                                    <th className="py-3 px-6 font-semibold">Location</th>
                                    <th className="py-3 px-6 font-semibold">Experience</th>
                                    <th className="py-3 px-6 font-semibold text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {openings.length > 0 ? (
                                    openings.map((job, index) => (
                                        <motion.tr
                                            key={job.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.6, delay: index * 0.1 }}
                                            className="border-b hover:bg-slate-100 transition-all"
                                        >
                                            <td className="py-4 px-6 text-gray-800">{job.title}</td>
                                            <td className="py-4 px-6 text-gray-700">{job.department}</td>
                                            <td className="py-4 px-6 text-gray-700">{job.location}</td>
                                            <td className="py-4 px-6 text-gray-700">{job.experience}</td>
                                            <td className="py-4 px-6 text-center">
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => handleOpenModal(job)}
                                                    className="px-5 py-2 rounded-full bg-pink-700 backdrop-blur-md border-2 border-gray-600 text-blue-50 font-semibold transition-all"
                                                >
                                                    I'm Interested
                                                </motion.button>
                                            </td>
                                        </motion.tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-8 text-center text-gray-500">
                                            No current openings available. Please check back later or send your CV to{" "}
                                            <a href={`mailto:${infoSection.hrEmail}`} className="text-pink-700 underline font-semibold">
                                                {infoSection.hrEmail}
                                            </a>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* Careers Full Width Section */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="relative w-full bg-gradient-to-b from-blue-50 backdrop-blur-lg border border-white/30 shadow-xl p-8 md:p-20"
                >
                    <div className="flex flex-col md:flex-row items-center justify-between mb-8">
                        <div className="flex items-center gap-4 mb-4 md:mb-0">
                            <FaUserTie className="text-slate-900 text-5xl" />
                            <h1 className="text-4xl font-bold text-blue-950">
                                {infoSection.title}
                            </h1>
                        </div>
                    </div>

                    <p className="text-gray-700 leading-relaxed text-lg max-w-7xl">
                        {infoSection.paragraphOne.includes("Jai Hind Auto Tech Industries") ? (
                            <>
                                The career opportunities at <strong className="text-pink-700">Jai Hind Auto Tech Industries</strong> are
                                {infoSection.paragraphOne.replace(/^The career opportunities at Jai Hind Auto Tech Industries are/i, "")}
                            </>
                        ) : (
                            infoSection.paragraphOne
                        )}{" "}
                        <a
                            href={`mailto:${infoSection.hrEmail}`}
                            className="text-pink-700 underline font-bold"
                        >
                            {infoSection.hrEmail}
                        </a>
                        .
                    </p>

                    <p className="mt-4 text-lg">
                        {infoSection.paragraphTwo}
                    </p>
                </motion.div>

                {/* Modal */}
                <AnimatePresence>
                    {isModalOpen && (
                        <motion.div
                            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50 mt-12 p-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <motion.div
                                initial={{ y: 50, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 50, opacity: 0 }}
                                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                                className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 relative"
                            >
                                <button
                                    onClick={handleCloseModal}
                                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
                                >
                                    <FaTimes size={20} />
                                </button>

                                <div className="text-center mb-6">
                                    <FaBriefcase className="mx-auto text-blue-800 text-3xl mb-2" />
                                    <h3 className="text-2xl font-bold text-blue-950">I'm Interested</h3>
                                    <p className="text-gray-600">
                                        Apply for <strong>{selectedJob?.title}</strong> position
                                    </p>
                                </div>

                                <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                                    <input
                                        type="text"
                                        placeholder="Full Name"
                                        {...register("name", { required: true })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-700 outline-none"
                                    />
                                    <input
                                        type="email"
                                        placeholder="Email Address"
                                        {...register("email", { required: true })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-700 outline-none"
                                    />
                                    <textarea
                                        placeholder="Message / Cover Letter"
                                        rows="3"
                                        {...register("message")}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-700 outline-none"
                                    ></textarea>
                                    <div>
                                        <label className="block mb-1 text-sm font-medium">Upload Resume (PDF/DOC)</label>
                                        <input
                                            type="file"
                                            accept=".pdf,.doc,.docx"
                                            {...register("resume", { required: true })}
                                            className="w-full border p-2 rounded-lg text-sm cursor-pointer"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className={`w-full py-3 rounded-xl font-medium transition-all ${submitting
                                            ? "bg-gray-400 cursor-not-allowed"
                                            : "bg-blue-950 text-white hover:bg-blue-800"
                                            }`}
                                    >
                                        {submitting ? "Submitting Application..." : "Submit Application"}
                                    </button>
                                </form>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

            </div>
            <Footer />
        </div>
    );
}