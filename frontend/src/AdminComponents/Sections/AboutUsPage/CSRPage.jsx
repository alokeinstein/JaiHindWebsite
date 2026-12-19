import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage } from "react-icons/fi";
import { BsImages, BsCardText, BsQuote } from "react-icons/bs";
import { MdOutlineVolunteerActivism } from "react-icons/md";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function CSRPageSection() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header");

    // ==================== STATE ====================
    const [header, setHeader] = useState({ title: "Our CSR Initiatives", description: "" });
    const [bannerImages, setBannerImages] = useState([]);
    const [initiatives, setInitiatives] = useState([]);
    const [closingStatement, setClosingStatement] = useState("");

    // Form states
    const [newBannerImage, setNewBannerImage] = useState(null);
    const [newBannerImagePreview, setNewBannerImagePreview] = useState("");

    const [newInitiative, setNewInitiative] = useState({ title: "", description: "" });
    const [newInitiativeImage, setNewInitiativeImage] = useState(null);
    const [newInitiativeImagePreview, setNewInitiativeImagePreview] = useState("");

    // Edit states
    const [editingInitiative, setEditingInitiative] = useState(null);
    const [editingInitiativeImage, setEditingInitiativeImage] = useState(null);
    const [editingInitiativeImagePreview, setEditingInitiativeImagePreview] = useState("");

    // Saving states
    const [savingHeader, setSavingHeader] = useState(false);
    const [savingBanner, setSavingBanner] = useState(false);
    const [savingInitiative, setSavingInitiative] = useState(false);
    const [savingClosing, setSavingClosing] = useState(false);

    // Refs
    const bannerImageRef = useRef(null);
    const newInitiativeImageRef = useRef(null);
    const editInitiativeImageRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/csr-page", "GET");
            if (data.success) {
                setHeader(data.data.header);
                setBannerImages(data.data.bannerImages);
                setInitiatives(data.data.initiatives);
                setClosingStatement(data.data.closingStatement);
            }
        } catch (err) {
            console.log("Error fetching data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== HANDLERS ====================
    const handleImageSelect = (e, type) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file", "error");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            showToast("File size should be less than 10MB", "error");
            return;
        }

        const preview = URL.createObjectURL(file);

        if (type === "banner") {
            setNewBannerImage(file);
            setNewBannerImagePreview(preview);
        } else if (type === "newInitiative") {
            setNewInitiativeImage(file);
            setNewInitiativeImagePreview(preview);
        } else if (type === "editInitiative") {
            setEditingInitiativeImage(file);
            setEditingInitiativeImagePreview(preview);
        }
    };

    // Header
    const handleSaveHeader = async () => {
        if (!header.title || !header.description) {
            showToast("Title and description are required", "error");
            return;
        }
        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/csr-page/header", "PUT", header);
            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // Banner Images
    const handleAddBannerImage = async () => {
        if (!newBannerImage) {
            showToast("Please select an image", "error");
            return;
        }
        if (bannerImages.length >= 10) {
            showToast("Maximum 10 banner images allowed", "error");
            return;
        }

        setSavingBanner(true);
        try {
            const formData = new FormData();
            formData.append("image", newBannerImage);

            const data = await fetchWrapper("/api/v1/content/csr-page/banner", "POST", formData, true);
            if (data.success) {
                setBannerImages([...bannerImages, data.data]);
                setNewBannerImage(null);
                setNewBannerImagePreview("");
                showToast("Banner image added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add banner image", "error");
        } finally {
            setSavingBanner(false);
        }
    };

    const handleDeleteBannerImage = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/csr-page/banner/${id}`, "DELETE");
            if (data.success) {
                setBannerImages(bannerImages.filter(img => img.id !== id));
                showToast("Banner image deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete banner image", "error");
        }
    };

    // Initiatives
    const handleAddInitiative = async () => {
        if (!newInitiative.title || !newInitiative.description) {
            showToast("Title and description are required", "error");
            return;
        }
        if (initiatives.length >= 20) {
            showToast("Maximum 20 initiatives allowed", "error");
            return;
        }

        setSavingInitiative(true);
        try {
            const formData = new FormData();
            formData.append("title", newInitiative.title);
            formData.append("description", newInitiative.description);
            if (newInitiativeImage) {
                formData.append("image", newInitiativeImage);
            }

            const data = await fetchWrapper("/api/v1/content/csr-page/initiatives", "POST", formData, true);
            if (data.success) {
                setInitiatives([...initiatives, data.data]);
                setNewInitiative({ title: "", description: "" });
                setNewInitiativeImage(null);
                setNewInitiativeImagePreview("");
                showToast("Initiative added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add initiative", "error");
        } finally {
            setSavingInitiative(false);
        }
    };

    const handleUpdateInitiative = async (id) => {
        if (!editingInitiative.title || !editingInitiative.description) {
            showToast("Title and description are required", "error");
            return;
        }

        setSavingInitiative(true);
        try {
            const formData = new FormData();
            formData.append("title", editingInitiative.title);
            formData.append("description", editingInitiative.description);
            if (editingInitiativeImage) {
                formData.append("image", editingInitiativeImage);
            }

            const data = await fetchWrapper(`/api/v1/content/csr-page/initiatives/${id}`, "PUT", formData, true);
            if (data.success) {
                setInitiatives(initiatives.map(i => i.id === id ? data.data : i));
                setEditingInitiative(null);
                setEditingInitiativeImage(null);
                setEditingInitiativeImagePreview("");
                showToast("Initiative updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update initiative", "error");
        } finally {
            setSavingInitiative(false);
        }
    };

    const handleDeleteInitiative = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/csr-page/initiatives/${id}`, "DELETE");
            if (data.success) {
                setInitiatives(initiatives.filter(i => i.id !== id));
                showToast("Initiative deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete initiative", "error");
        }
    };

    // Closing Statement
    const handleSaveClosingStatement = async () => {
        if (!closingStatement.trim()) {
            showToast("Quote is required", "error");
            return;
        }
        setSavingClosing(true);
        try {
            const data = await fetchWrapper("/api/v1/content/csr-page/closing-statement", "PUT", { quote: closingStatement });
            if (data.success) {
                showToast("Closing statement updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update closing statement", "error");
        } finally {
            setSavingClosing(false);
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

    const tabs = [
        { id: "header", label: "Header", icon: <BsCardText size={18} /> },
        { id: "banner", label: "Banner Slider", icon: <BsImages size={18} /> },
        { id: "initiatives", label: "Initiatives", icon: <MdOutlineVolunteerActivism size={18} /> },
        { id: "closing", label: "Closing Quote", icon: <BsQuote size={18} /> },
    ];

    return (
        <div className="p-4 w-full mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">CSR Page</h1>
                <p className="text-gray-500 text-sm mt-1">Manage Corporate Social Responsibility page content</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
                {tabs.map((tab) => (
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

            {/* ==================== HEADER TAB ==================== */}
            {activeTab === "header" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Page Header</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                            <input
                                type="text"
                                value={header.title}
                                onChange={(e) => setHeader({ ...header, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                                placeholder="Our CSR Initiatives"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                            <textarea
                                value={header.description}
                                onChange={(e) => setHeader({ ...header, description: e.target.value })}
                                rows={5}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none resize-none"
                                placeholder="Page description..."
                            />
                        </div>
                        <button onClick={handleSaveHeader} disabled={savingHeader} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                            {savingHeader ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiSave size={18} />}
                            Save Header
                        </button>
                    </div>
                </div>
            )}

            {/* ==================== BANNER TAB ==================== */}
            {activeTab === "banner" && (
                <div className="space-y-6">
                    {/* Add Banner Image */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" /> Add Banner Image
                        </h2>
                        <div className="flex flex-wrap gap-4 items-end">
                            <div>
                                {newBannerImagePreview ? (
                                    <div className="relative w-48 h-28 rounded-xl overflow-hidden bg-gray-200">
                                        <img src={newBannerImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        <button onClick={() => { setNewBannerImage(null); setNewBannerImagePreview(""); }} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={12} /></button>
                                    </div>
                                ) : (
                                    <button onClick={() => bannerImageRef.current?.click()} className="w-48 h-28 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400">
                                        <FiUpload size={24} /><span className="text-xs mt-1">Select Image</span>
                                    </button>
                                )}
                                <input type="file" ref={bannerImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "banner")} className="hidden" />
                            </div>
                            <button onClick={handleAddBannerImage} disabled={savingBanner || !newBannerImage} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                                {savingBanner ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                                Add Image
                            </button>
                        </div>
                    </div>

                    {/* Banner Images Grid */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Banner Images ({bannerImages.length}/10)</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            <AnimatePresence>
                                {bannerImages.map((img, index) => (
                                    <motion.div key={img.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative group">
                                        <div className="relative w-full h-24 rounded-xl overflow-hidden bg-gray-200">
                                            <img src={img.imageUrl} alt={`Banner ${index + 1}`} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button onClick={() => handleDeleteBannerImage(img.id)} className="p-2 bg-white rounded-full text-red-500"><FiTrash2 size={14} /></button>
                                            </div>
                                        </div>
                                        <span className="absolute top-1 left-1 bg-black/50 text-white text-xs px-2 py-0.5 rounded">{index + 1}</span>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                        {bannerImages.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                <BsImages size={48} className="mx-auto mb-3 opacity-50" />
                                <p>No banner images added yet</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ==================== INITIATIVES TAB ==================== */}
            {activeTab === "initiatives" && (
                <div className="space-y-6">
                    {/* Add Initiative */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" /> Add Initiative
                        </h2>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                                    <input
                                        type="text"
                                        value={newInitiative.title}
                                        onChange={(e) => setNewInitiative({ ...newInitiative, title: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                        placeholder="e.g., Plantation Drive"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Image</label>
                                    {newInitiativeImagePreview ? (
                                        <div className="relative w-32 h-20 rounded-lg overflow-hidden bg-gray-200">
                                            <img src={newInitiativeImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            <button onClick={() => { setNewInitiativeImage(null); setNewInitiativeImagePreview(""); }} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={10} /></button>
                                        </div>
                                    ) : (
                                        <button onClick={() => newInitiativeImageRef.current?.click()} className="w-32 h-20 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-pink-400">
                                            <FiUpload size={16} /><span className="text-xs">Upload</span>
                                        </button>
                                    )}
                                    <input type="file" ref={newInitiativeImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "newInitiative")} className="hidden" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                                <textarea
                                    value={newInitiative.description}
                                    onChange={(e) => setNewInitiative({ ...newInitiative, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl resize-none"
                                    placeholder="Initiative description..."
                                />
                            </div>
                            <button onClick={handleAddInitiative} disabled={savingInitiative || !newInitiative.title || !newInitiative.description} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                                {savingInitiative ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                                Add Initiative
                            </button>
                        </div>
                    </div>

                    {/* Initiatives List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Initiatives ({initiatives.length}/20)</h2>
                        <div className="space-y-4">
                            <AnimatePresence>
                                {initiatives.map((initiative, index) => (
                                    <motion.div key={initiative.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-gray-50 rounded-xl p-4">
                                        {editingInitiative?.id === initiative.id ? (
                                            <div className="space-y-3">
                                                <div className="flex gap-4">
                                                    <div className="shrink-0">
                                                        <div className="relative w-24 h-20 rounded-lg overflow-hidden bg-gray-200">
                                                            <img src={editingInitiativeImagePreview || editingInitiative.imageUrl || "https://via.placeholder.com/200"} alt="Preview" className="w-full h-full object-cover" />
                                                            <button onClick={() => editInitiativeImageRef.current?.click()} className="absolute bottom-1 right-1 bg-white/80 p-1 rounded"><FiUpload size={10} /></button>
                                                        </div>
                                                        <input type="file" ref={editInitiativeImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "editInitiative")} className="hidden" />
                                                    </div>
                                                    <div className="flex-1 space-y-2">
                                                        <input type="text" value={editingInitiative.title} onChange={(e) => setEditingInitiative({ ...editingInitiative, title: e.target.value })} className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm" placeholder="Title" />
                                                        <textarea value={editingInitiative.description} onChange={(e) => setEditingInitiative({ ...editingInitiative, description: e.target.value })} rows={2} className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm resize-none" placeholder="Description" />
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleUpdateInitiative(initiative.id)} disabled={savingInitiative} className="flex items-center gap-1 px-4 py-1.5 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50">
                                                        {savingInitiative ? <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div> : <FiCheck size={14} />} Save
                                                    </button>
                                                    <button onClick={() => { setEditingInitiative(null); setEditingInitiativeImage(null); setEditingInitiativeImagePreview(""); }} className="flex items-center gap-1 px-4 py-1.5 bg-gray-500 text-white rounded-lg text-sm">
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex gap-4">
                                                {initiative.imageUrl && (
                                                    <img src={initiative.imageUrl} alt={initiative.title} className="w-24 h-20 rounded-lg object-cover shrink-0" />
                                                )}
                                                <div className="flex-1">
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <span className="text-xs text-gray-400">#{index + 1}</span>
                                                            <h3 className="font-semibold text-gray-800">{initiative.title}</h3>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            <button onClick={() => { setEditingInitiative({ ...initiative }); setEditingInitiativeImagePreview(""); }} className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg"><FiEdit2 size={14} /></button>
                                                            <button onClick={() => handleDeleteInitiative(initiative.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg"><FiTrash2 size={14} /></button>
                                                        </div>
                                                    </div>
                                                    <p className="text-gray-600 text-sm mt-1 line-clamp-2">{initiative.description}</p>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {initiatives.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <MdOutlineVolunteerActivism size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No initiatives added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== CLOSING STATEMENT TAB ==================== */}
            {activeTab === "closing" && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <BsQuote size={20} className="text-pink-600" /> Closing Statement
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Quote *</label>
                            <textarea
                                value={closingStatement}
                                onChange={(e) => setClosingStatement(e.target.value)}
                                rows={4}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none resize-none"
                                placeholder="Empowering communities, enriching lives..."
                            />
                            <p className="text-xs text-gray-400 mt-1">This quote will appear at the bottom of the CSR page in italic style.</p>
                        </div>
                        <button onClick={handleSaveClosingStatement} disabled={savingClosing} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                            {savingClosing ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiSave size={18} />}
                            Save Quote
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}