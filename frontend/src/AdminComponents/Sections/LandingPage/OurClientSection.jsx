import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { FiUsers } from "react-icons/fi";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function OurClientSection() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header"); // "header" | "logos"

    // ==================== HEADER STATE ====================
    const [headerData, setHeaderData] = useState({
        title: "Our Nationwide & Global Customers",
        subtitle: "Trusted by leading organizations across continents.",
        backgroundImage: "",
    });
    const [savingHeader, setSavingHeader] = useState(false);
    const [bgImageFile, setBgImageFile] = useState(null);
    const [bgImagePreview, setBgImagePreview] = useState(null);
    const bgImageRef = useRef(null);

    // ==================== CLIENT LOGOS STATE ====================
    const [clientLogos, setClientLogos] = useState([]);
    const [newLogoFiles, setNewLogoFiles] = useState([]);
    const [newLogoPreviews, setNewLogoPreviews] = useState([]);
    const [savingLogos, setSavingLogos] = useState(false);
    const logoInputRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchClientData();
    }, []);

    const fetchClientData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-clients", "GET");

            if (data.success) {
                if (data.data.header) {
                    setHeaderData(data.data.header);
                    setBgImagePreview(data.data.header.backgroundImage);
                }
                if (data.data.logos) {
                    setClientLogos(data.data.logos);
                }
            }
        } catch (err) {
            console.log("Using default data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== HEADER HANDLERS ====================
    const handleBgImageSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file", "error");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast("Image must be less than 5MB", "error");
            return;
        }

        setBgImageFile(file);
        setBgImagePreview(URL.createObjectURL(file));
    };

    const handleSaveHeader = async () => {
        setSavingHeader(true);
        try {
            const formData = new FormData();
            formData.append("title", headerData.title);
            formData.append("subtitle", headerData.subtitle);
            if (bgImageFile) {
                formData.append("backgroundImage", bgImageFile);
            }

            const data = await fetchWrapper("/api/v1/content/our-clients/header", "PUT", formData, true);

            if (data.success) {
                setHeaderData(data.data);
                setBgImageFile(null);
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // ==================== LOGO HANDLERS ====================
    const handleLogoSelect = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const validFiles = files.filter(file => {
            if (!file.type.startsWith("image/")) {
                showToast(`${file.name} is not an image`, "error");
                return false;
            }
            if (file.size > 2 * 1024 * 1024) {
                showToast(`${file.name} exceeds 2MB limit`, "error");
                return false;
            }
            return true;
        });

        const totalCount = clientLogos.length + newLogoFiles.length + validFiles.length;
        if (totalCount > 20) {
            showToast("Maximum 20 client logos allowed", "error");
            return;
        }

        setNewLogoFiles([...newLogoFiles, ...validFiles]);
        setNewLogoPreviews([...newLogoPreviews, ...validFiles.map(f => URL.createObjectURL(f))]);
    };

    const handleRemoveNewLogo = (index) => {
        setNewLogoFiles(newLogoFiles.filter((_, i) => i !== index));
        setNewLogoPreviews(newLogoPreviews.filter((_, i) => i !== index));
    };

    const handleUploadLogos = async () => {
        if (newLogoFiles.length === 0) {
            showToast("Please select logos to upload", "error");
            return;
        }

        setSavingLogos(true);
        try {
            const formData = new FormData();
            newLogoFiles.forEach(file => {
                formData.append("logos", file);
            });

            const data = await fetchWrapper("/api/v1/content/our-clients/logos", "POST", formData, true);

            if (data.success) {
                setClientLogos([...clientLogos, ...data.data]);
                setNewLogoFiles([]);
                setNewLogoPreviews([]);
                showToast("Logos uploaded successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to upload logos", "error");
        } finally {
            setSavingLogos(false);
        }
    };

    const handleDeleteLogo = async (id) => {
        if (clientLogos.length <= 1) {
            showToast("At least one logo is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/our-clients/logos/${id}`, "DELETE");

            if (data.success) {
                setClientLogos(clientLogos.filter(logo => logo.id !== id));
                showToast("Logo deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete logo", "error");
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
                    <h1 className="text-2xl font-bold text-gray-800">Our Clients</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage section header and client logos
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {[
                    { id: "header", label: "Header & Background", icon: <MdOutlineTextFields size={18} /> },
                    { id: "logos", label: "Client Logos", icon: <FiUsers size={18} /> },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 font-medium text-sm transition-all border-b-2 -mb-0.5 ${activeTab === tab.id
                            ? "text-pink-600 border-pink-600"
                            : "text-gray-500 border-transparent hover:text-gray-700"
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* ==================== HEADER TAB ==================== */}
            {activeTab === "header" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <MdOutlineTextFields size={22} className="text-pink-600" />
                        Section Header
                    </h2>

                    <div className="space-y-4">
                        {/* Title */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Title
                            </label>
                            <input
                                type="text"
                                value={headerData.title}
                                onChange={(e) => setHeaderData({ ...headerData, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Our Nationwide & Global Customers"
                            />
                        </div>

                        {/* Subtitle */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Subtitle
                            </label>
                            <input
                                type="text"
                                value={headerData.subtitle}
                                onChange={(e) => setHeaderData({ ...headerData, subtitle: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Trusted by leading organizations across continents."
                            />
                        </div>

                        {/* Background Image */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-2 block">
                                Background Image
                            </label>
                            <div className="flex items-start gap-4">
                                {bgImagePreview ? (
                                    <div className="relative w-48 h-28 rounded-xl overflow-hidden">
                                        <img src={bgImagePreview} alt="Background" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm"></div>
                                        <button
                                            onClick={() => bgImageRef.current?.click()}
                                            className="absolute inset-0 flex items-center justify-center text-gray-600 hover:text-pink-600 transition"
                                        >
                                            <FiUpload size={24} />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => bgImageRef.current?.click()}
                                        className="w-48 h-28 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
                                    >
                                        <FiImage size={24} />
                                        <span className="text-xs mt-1">Upload Background</span>
                                    </button>
                                )}
                                <input
                                    type="file"
                                    ref={bgImageRef}
                                    accept="image/*"
                                    onChange={handleBgImageSelect}
                                    className="hidden"
                                />
                                <div className="text-xs text-gray-400">
                                    <p>Recommended: 1920x1080px</p>
                                    <p>Max size: 5MB</p>
                                    <p>Will have blur overlay applied</p>
                                </div>
                            </div>
                        </div>

                        {/* Preview */}
                        <div className="mt-6 relative rounded-xl overflow-hidden h-40">
                            <div
                                className="absolute inset-0 bg-cover bg-center"
                                style={{ backgroundImage: `url('${bgImagePreview || headerData.backgroundImage}')` }}
                            />
                            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm" />
                            <div className="relative z-10 flex flex-col items-center justify-center h-full text-center p-4">
                                <h3 className="text-xl font-bold text-gray-800">{headerData.title}</h3>
                                <p className="text-gray-600 text-sm mt-1">{headerData.subtitle}</p>
                            </div>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={handleSaveHeader}
                            disabled={savingHeader}
                            className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {savingHeader ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    <span>Saving...</span>
                                </>
                            ) : (
                                <>
                                    <FiSave size={18} />
                                    <span>Save Header</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== LOGOS TAB ==================== */}
            {activeTab === "logos" && (
                <div className="space-y-6">
                    {/* Upload New Logos */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Upload New Logos
                        </h2>

                        <div className="space-y-4">
                            {/* New Logo Previews */}
                            {newLogoPreviews.length > 0 && (
                                <div className="flex flex-wrap gap-3 p-4 bg-gray-50 rounded-xl">
                                    {newLogoPreviews.map((preview, index) => (
                                        <div key={index} className="relative w-28 h-20 rounded-lg overflow-hidden bg-white shadow-sm group">
                                            <img src={preview} alt={`New logo ${index}`} className="w-full h-full object-contain p-2" />
                                            <button
                                                onClick={() => handleRemoveNewLogo(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <button
                                    onClick={() => logoInputRef.current?.click()}
                                    className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-pink-400 hover:text-pink-600 transition"
                                >
                                    <FiUpload size={18} />
                                    Select Logos
                                </button>
                                <input
                                    type="file"
                                    ref={logoInputRef}
                                    accept="image/*"
                                    multiple
                                    onChange={handleLogoSelect}
                                    className="hidden"
                                />
                                <p className="text-xs text-gray-400">
                                    PNG/WebP with transparent background recommended. Max 2MB each.
                                </p>
                            </div>

                            {newLogoFiles.length > 0 && (
                                <button
                                    onClick={handleUploadLogos}
                                    disabled={savingLogos}
                                    className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    {savingLogos ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                            <span>Uploading...</span>
                                        </>
                                    ) : (
                                        <>
                                            <FiUpload size={18} />
                                            <span>Upload {newLogoFiles.length} Logo{newLogoFiles.length > 1 ? "s" : ""}</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Existing Logos */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiUsers size={20} className="text-pink-600" />
                            Client Logos ({clientLogos.length}/20)
                        </h2>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            <AnimatePresence>
                                {clientLogos.map((logo, index) => (
                                    <motion.div
                                        key={logo.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="relative group bg-gray-50 rounded-xl p-3 aspect-4/3 flex items-center justify-center"
                                    >
                                        <img
                                            src={logo.url}
                                            alt={`Client ${index + 1}`}
                                            className="max-w-full max-h-full object-contain"
                                        />

                                        {/* Delete Button */}
                                        <button
                                            onClick={() => handleDeleteLogo(logo.id)}
                                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg"
                                            title="Delete"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>

                                        {/* Index Badge */}
                                        <span className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-pink-100 text-pink-600 text-xs font-medium rounded">
                                            #{index + 1}
                                        </span>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {clientLogos.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-400">
                                    <FiUsers size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No client logos added yet</p>
                                    <p className="text-sm mt-1">Upload logos to display in the carousel</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Preview */}
                    {clientLogos.length > 0 && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">
                                Carousel Preview
                            </h2>
                            <div className="overflow-hidden rounded-xl bg-gray-100 p-6">
                                <div className="flex gap-8 animate-marquee">
                                    {[...clientLogos, ...clientLogos].slice(0, 10).map((logo, i) => (
                                        <div key={i} className="shrink-0 w-32 h-20 bg-white rounded-lg p-2 shadow-sm">
                                            <img
                                                src={logo.url}
                                                alt={`Client ${i}`}
                                                className="w-full h-full object-contain"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-2 text-center">
                                Logos will auto-scroll horizontally on the website
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}