import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage, FiDownload, FiMail, FiEye } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { BsBriefcase, BsPeople, BsPersonLinesFill } from "react-icons/bs";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function CareersAdminPage() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("lifeSection");

    // ==================== LIFE SECTION STATE ====================
    const [lifeSection, setLifeSection] = useState({
        title: "Life @ Jai Hind Auto Tech Industries",
        paragraphOne: "",
        paragraphTwo: "",
        imageUrl: "",
        imageFileId: "",
    });
    const [newLifeImage, setNewLifeImage] = useState(null);
    const [newLifeImagePreview, setNewLifeImagePreview] = useState("");
    const [savingLife, setSavingLife] = useState(false);
    const lifeImageRef = useRef(null);

    // ==================== INFO SECTION STATE ====================
    const [infoSection, setInfoSection] = useState({
        title: "Careers at Jai Hind Auto Tech Industries",
        paragraphOne: "",
        paragraphTwo: "",
        hrEmail: "hr@jaihindautotech.com",
    });
    const [savingInfo, setSavingInfo] = useState(false);

    // ==================== JOB OPENINGS STATE ====================
    const [openings, setOpenings] = useState([]);
    const [newOpening, setNewOpening] = useState({
        title: "",
        department: "",
        location: "",
        experience: "",
        description: "",
    });
    const [editingOpening, setEditingOpening] = useState(null);
    const [savingOpening, setSavingOpening] = useState(false);


    // ==================== APPLICATIONS STATE ====================
    const [applications, setApplications] = useState([]);
    const [loadingApplications, setLoadingApplications] = useState(false);


    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchCareersData();
    }, []);


    // ==================== FETCH APPLICATION DATA ====================
    useEffect(() => {
        if (activeTab === "applications") {
            fetchApplications();
        }
    }, [activeTab]);

    const fetchCareersData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/careers", "GET");

            if (data.success) {
                if (data.data.lifeSection) {
                    setLifeSection(data.data.lifeSection);
                }
                if (data.data.infoSection) {
                    setInfoSection(data.data.infoSection);
                }
                if (data.data.openings) {
                    setOpenings(data.data.openings);
                }
            }
        } catch (err) {
            console.log("Using default data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== LIFE SECTION HANDLERS ====================
    const handleLifeImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file", "error");
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            showToast("Image size should be less than 10MB", "error");
            return;
        }

        setNewLifeImage(file);
        setNewLifeImagePreview(URL.createObjectURL(file));
    };

    const handleSaveLifeSection = async () => {
        if (!lifeSection.title || !lifeSection.paragraphOne) {
            showToast("Title and first paragraph are required", "error");
            return;
        }

        setSavingLife(true);
        try {
            const formData = new FormData();
            formData.append("title", lifeSection.title);
            formData.append("paragraphOne", lifeSection.paragraphOne);
            formData.append("paragraphTwo", lifeSection.paragraphTwo || "");

            if (newLifeImage) {
                formData.append("image", newLifeImage);
            }

            const data = await fetchWrapper("/api/v1/content/careers/life-section", "PUT", formData, true);

            if (data.success) {
                setLifeSection(data.data);
                setNewLifeImage(null);
                setNewLifeImagePreview("");
                showToast("Life section updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update life section", "error");
        } finally {
            setSavingLife(false);
        }
    };

    // ==================== INFO SECTION HANDLERS ====================
    const handleSaveInfoSection = async () => {
        if (!infoSection.title || !infoSection.paragraphOne) {
            showToast("Title and first paragraph are required", "error");
            return;
        }

        setSavingInfo(true);
        try {
            const data = await fetchWrapper("/api/v1/content/careers/info-section", "PUT", infoSection);

            if (data.success) {
                setInfoSection(data.data);
                showToast("Info section updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update info section", "error");
        } finally {
            setSavingInfo(false);
        }
    };

    // ==================== JOB OPENINGS HANDLERS ====================
    const handleAddOpening = async () => {
        if (!newOpening.title || !newOpening.department || !newOpening.location || !newOpening.experience) {
            showToast("Please fill all required fields", "error");
            return;
        }

        if (openings.length >= 20) {
            showToast("Maximum 20 job openings allowed", "error");
            return;
        }

        setSavingOpening(true);
        try {
            const data = await fetchWrapper("/api/v1/content/careers/openings", "POST", newOpening);

            if (data.success) {
                setOpenings([...openings, data.data]);
                setNewOpening({ title: "", department: "", location: "", experience: "", description: "" });
                showToast("Job opening added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add job opening", "error");
        } finally {
            setSavingOpening(false);
        }
    };

    const handleUpdateOpening = async (id) => {
        if (!editingOpening.title || !editingOpening.department || !editingOpening.location || !editingOpening.experience) {
            showToast("Please fill all required fields", "error");
            return;
        }

        setSavingOpening(true);
        try {
            const data = await fetchWrapper(`/api/v1/content/careers/openings/${id}`, "PUT", editingOpening);

            if (data.success) {
                setOpenings(openings.map(o => o.id === id ? data.data : o));
                setEditingOpening(null);
                showToast("Job opening updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update job opening", "error");
        } finally {
            setSavingOpening(false);
        }
    };

    const handleDeleteOpening = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/careers/openings/${id}`, "DELETE");

            if (data.success) {
                setOpenings(openings.filter(o => o.id !== id));
                showToast("Job opening deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete job opening", "error");
        }
    };



    // ==================== JOB OPENINGS HANDLERS ====================
    const fetchApplications = async () => {
        setLoadingApplications(true);
        try {
            const data = await fetchWrapper("/api/v1/content/careers/applications", "GET");
            if (data.success) {
                setApplications(data.data);
            }
        } catch (err) {
            showToast("Failed to fetch applications", "error");
        } finally {
            setLoadingApplications(false);
        }
    };


    // ==================== RENDER ====================
    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-600"></div>
            </div>
        );
    }

    return (
        <div className="p-4 w-full mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Careers Page</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage careers page content and job openings</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
                {[
                    { id: "lifeSection", label: "Life @ JHAI", icon: <BsPeople size={18} /> },
                    { id: "infoSection", label: "Careers Info", icon: <MdOutlineTextFields size={18} /> },
                    { id: "openings", label: "Job Openings", icon: <BsBriefcase size={18} /> },
                    { id: "applications", label: "Applications", icon: <BsPersonLinesFill size={18} /> },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm transition-all border-b-2 -mb-0.5 whitespace-nowrap ${activeTab === tab.id
                            ? "text-pink-600 border-pink-600"
                            : "text-gray-500 border-transparent hover:text-gray-700"
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ==================== LIFE SECTION TAB ==================== */}
            {activeTab === "lifeSection" && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BsPeople size={20} className="text-pink-600" />
                            Life @ Jai Hind Section
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Section Title *</label>
                                <input
                                    type="text"
                                    value={lifeSection.title}
                                    onChange={(e) => setLifeSection({ ...lifeSection, title: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="Life @ Jai Hind Auto Tech Industries"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">First Paragraph *</label>
                                <textarea
                                    value={lifeSection.paragraphOne}
                                    onChange={(e) => setLifeSection({ ...lifeSection, paragraphOne: e.target.value })}
                                    rows={4}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Main paragraph about company culture..."
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Second Paragraph</label>
                                <textarea
                                    value={lifeSection.paragraphTwo}
                                    onChange={(e) => setLifeSection({ ...lifeSection, paragraphTwo: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Additional paragraph (optional)..."
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-2 block">Section Image</label>
                                {(newLifeImagePreview || lifeSection.imageUrl) ? (
                                    <div className="relative w-full max-w-md h-48 rounded-xl overflow-hidden bg-gray-200">
                                        <img
                                            src={newLifeImagePreview || lifeSection.imageUrl}
                                            alt="Life section"
                                            className="w-full h-full object-cover"
                                        />
                                        <button
                                            onClick={() => lifeImageRef.current?.click()}
                                            className="absolute bottom-3 right-3 bg-white/90 text-gray-700 px-3 py-2 rounded-lg hover:bg-white transition flex items-center gap-2"
                                        >
                                            <FiUpload size={16} />
                                            Change
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => lifeImageRef.current?.click()}
                                        className="w-full max-w-md h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
                                    >
                                        <FiImage size={32} />
                                        <span className="mt-2">Upload Image</span>
                                    </button>
                                )}
                                <input
                                    type="file"
                                    ref={lifeImageRef}
                                    accept="image/*"
                                    onChange={handleLifeImageSelect}
                                    className="hidden"
                                />
                            </div>

                            <button
                                onClick={handleSaveLifeSection}
                                disabled={savingLife}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingLife ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <>
                                        <FiSave size={18} />
                                        <span>Save Life Section</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== INFO SECTION TAB ==================== */}
            {activeTab === "infoSection" && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <MdOutlineTextFields size={22} className="text-pink-600" />
                            Careers Info Section
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Section Title *</label>
                                <input
                                    type="text"
                                    value={infoSection.title}
                                    onChange={(e) => setInfoSection({ ...infoSection, title: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="Careers at Jai Hind Auto Tech Industries"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">First Paragraph *</label>
                                <textarea
                                    value={infoSection.paragraphOne}
                                    onChange={(e) => setInfoSection({ ...infoSection, paragraphOne: e.target.value })}
                                    rows={4}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Main paragraph about career opportunities..."
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Second Paragraph</label>
                                <textarea
                                    value={infoSection.paragraphTwo}
                                    onChange={(e) => setInfoSection({ ...infoSection, paragraphTwo: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Additional paragraph (optional)..."
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">HR Email</label>
                                <input
                                    type="email"
                                    value={infoSection.hrEmail}
                                    onChange={(e) => setInfoSection({ ...infoSection, hrEmail: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="hr@jaihindautotech.com"
                                />
                            </div>

                            <button
                                onClick={handleSaveInfoSection}
                                disabled={savingInfo}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingInfo ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <>
                                        <FiSave size={18} />
                                        <span>Save Info Section</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== JOB OPENINGS TAB ==================== */}
            {activeTab === "openings" && (
                <div className="space-y-6">
                    {/* Add New Opening */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Job Opening
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Position Title *</label>
                                    <input
                                        type="text"
                                        value={newOpening.title}
                                        onChange={(e) => setNewOpening({ ...newOpening, title: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., Plant Head"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Department *</label>
                                    <input
                                        type="text"
                                        value={newOpening.department}
                                        onChange={(e) => setNewOpening({ ...newOpening, department: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., Operation"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Location *</label>
                                    <input
                                        type="text"
                                        value={newOpening.location}
                                        onChange={(e) => setNewOpening({ ...newOpening, location: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., Pune"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Experience *</label>
                                    <input
                                        type="text"
                                        value={newOpening.experience}
                                        onChange={(e) => setNewOpening({ ...newOpening, experience: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., 10+ years"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Description</label>
                                <textarea
                                    value={newOpening.description}
                                    onChange={(e) => setNewOpening({ ...newOpening, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Job description (optional)..."
                                />
                            </div>

                            <button
                                onClick={handleAddOpening}
                                disabled={savingOpening || !newOpening.title || !newOpening.department || !newOpening.location || !newOpening.experience}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingOpening ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                    <FiPlus size={18} />
                                )}
                                <span>Add Job Opening</span>
                            </button>
                        </div>
                    </div>

                    {/* Openings List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BsBriefcase size={20} className="text-pink-600" />
                            Job Openings ({openings.length}/20)
                        </h2>

                        <div className="space-y-3">
                            <AnimatePresence>
                                {openings.map((opening, index) => (
                                    <motion.div
                                        key={opening.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="bg-gray-50 rounded-xl overflow-hidden"
                                    >
                                        {editingOpening?.id === opening.id ? (
                                            <div className="p-4 space-y-3">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <input
                                                        type="text"
                                                        value={editingOpening.title}
                                                        onChange={(e) => setEditingOpening({ ...editingOpening, title: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Position Title"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={editingOpening.department}
                                                        onChange={(e) => setEditingOpening({ ...editingOpening, department: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Department"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={editingOpening.location}
                                                        onChange={(e) => setEditingOpening({ ...editingOpening, location: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Location"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={editingOpening.experience}
                                                        onChange={(e) => setEditingOpening({ ...editingOpening, experience: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Experience"
                                                    />
                                                </div>
                                                <textarea
                                                    value={editingOpening.description || ""}
                                                    onChange={(e) => setEditingOpening({ ...editingOpening, description: e.target.value })}
                                                    rows={2}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                    placeholder="Description"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateOpening(opening.id)}
                                                        disabled={savingOpening}
                                                        className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingOpening ? (
                                                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                        ) : (
                                                            <FiCheck size={14} />
                                                        )}
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingOpening(null)}
                                                        className="flex items-center gap-1 px-4 py-2 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="p-4">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <span className="w-8 h-8 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-sm font-semibold">
                                                            {index + 1}
                                                        </span>
                                                        <div>
                                                            <h3 className="font-semibold text-gray-800">{opening.title}</h3>
                                                            <p className="text-sm text-gray-500">
                                                                {opening.department} • {opening.location} • {opening.experience}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => setEditingOpening({ ...opening })}
                                                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                        >
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteOpening(opening.id)}
                                                            className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                        >
                                                            <FiTrash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                                {opening.description && (
                                                    <p className="mt-2 text-sm text-gray-600 ml-11">{opening.description}</p>
                                                )}
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {openings.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <BsBriefcase size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No job openings added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== APPLICATIONS TAB ==================== */}
            {activeTab === "applications" && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                                <BsPersonLinesFill size={20} className="text-pink-600" />
                                Job Applications ({applications.length})
                            </h2>
                        </div>

                        {loadingApplications ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600"></div>
                            </div>
                        ) : applications.length === 0 ? (
                            <div className="text-center py-12 text-gray-400">
                                <BsPersonLinesFill size={48} className="mx-auto mb-3 opacity-50" />
                                <p>No applications received yet</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-600 text-sm">
                                            <th className="py-3 px-4 font-medium">S. No.</th>
                                            <th className="py-3 px-4 font-medium">Applicant</th>
                                            <th className="py-3 px-4 font-medium">Position</th>
                                            <th className="py-3 px-4 font-medium">Message</th>
                                            <th className="py-3 px-4 font-medium">Applied On</th>
                                            <th className="py-3 px-4 font-medium text-center">Resume</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <AnimatePresence>
                                            {applications.map((app, index) => (
                                                <motion.tr
                                                    key={app.id}
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: index * 0.03 }}
                                                    className="border-t border-gray-100 hover:bg-gray-50 transition"
                                                >
                                                    <td className="py-3 px-4 text-gray-500 text-sm">{index + 1}</td>
                                                    <td className="py-3 px-4">
                                                        <p className="font-medium text-gray-800 text-sm">{app.name}</p>
                                                        <a
                                                            href={`mailto:${app.email}`}
                                                            className="text-xs text-pink-600 hover:underline flex items-center gap-1 mt-0.5"
                                                        >
                                                            <FiMail size={11} /> {app.email}
                                                        </a>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span className="text-xs font-semibold uppercase text-pink-600 bg-pink-50 px-2 py-1 rounded-full">
                                                            {app.jobTitle}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4 max-w-xs">
                                                        <p className="text-sm text-gray-600 truncate">
                                                            {app.message || "—"}
                                                        </p>
                                                    </td>
                                                    <td className="py-3 px-4 text-sm text-gray-500 whitespace-nowrap">
                                                        {new Date(app.appliedAt).toLocaleDateString("en-IN", {
                                                            day: "2-digit",
                                                            month: "short",
                                                            year: "numeric",
                                                        })}
                                                    </td>
                                                    <td className="py-3 px-4 text-center">
                                                        <a
                                                            href={app.resumeUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            download
                                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition"
                                                        >
                                                            <FiDownload size={13} /> Resume
                                                        </a>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div >
            )
            }

        </div >
    );
}