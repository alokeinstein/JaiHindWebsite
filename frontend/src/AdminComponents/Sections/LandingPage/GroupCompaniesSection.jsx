import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage } from "react-icons/fi";
import { BsBuildings } from "react-icons/bs";
import { BiStats } from "react-icons/bi";
import { MdOutlineTextFields } from "react-icons/md";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function GroupCompaniesSection() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header"); 

    // ==================== HEADER STATE ====================
    const [headerData, setHeaderData] = useState({
        title: "Smarter Solutions For",
        highlightedTitle: "Industries & People",
        description: "Jai Hind has been a significant player in the automotive industry for almost two decades. Our philosophy is to always put the customer first, this commitment guides every action of our company because customer satisfaction is our top priority.",
        buttonText: "Explore More",
    });
    const [savingHeader, setSavingHeader] = useState(false);

    // ==================== PLANTS STATE ====================
    const [plants, setPlants] = useState([]);
    const [editingPlant, setEditingPlant] = useState(null);
    const [newPlant, setNewPlant] = useState({ name: "", company: "", address: "", image: "" });
    const [plantImageFile, setPlantImageFile] = useState(null);
    const [plantImagePreview, setPlantImagePreview] = useState(null);
    const [savingPlant, setSavingPlant] = useState(false);
    const plantImageRef = useRef(null);

    // ==================== STATS STATE ====================
    const [stats, setStats] = useState([]);
    const [editingStat, setEditingStat] = useState(null);
    const [newStat, setNewStat] = useState({ icon: "", number: "", suffix: "", label: "" });
    const [statIconFile, setStatIconFile] = useState(null);
    const [statIconPreview, setStatIconPreview] = useState(null);
    const [savingStat, setSavingStat] = useState(false);
    const statIconRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchGroupCompaniesData();
    }, []);

    const fetchGroupCompaniesData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/group-companies", "GET");

            if (data.success) {
                if (data.data.header) {
                    setHeaderData(data.data.header);
                }
                if (data.data.plants) {
                    setPlants(data.data.plants);
                }
                if (data.data.stats) {
                    setStats(data.data.stats);
                }
            }
        } catch (err) {
            console.log("Using default data:", err);
        } finally {
            setLoading(false);
        }
    };

    // ==================== HEADER HANDLERS ====================
    const handleSaveHeader = async () => {
        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/group-companies/header", "PUT", headerData);

            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // ==================== PLANTS HANDLERS ====================
    const handlePlantImageSelect = (e, isEditing = false) => {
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

        setPlantImageFile(file);
        setPlantImagePreview(URL.createObjectURL(file));
    };

    const handleAddPlant = async () => {
        if (!newPlant.name || !newPlant.company || !newPlant.address) {
            showToast("Please fill all required fields", "error");
            return;
        }

        setSavingPlant(true);
        try {
            const formData = new FormData();
            formData.append("name", newPlant.name);
            formData.append("company", newPlant.company);
            formData.append("address", newPlant.address);
            if (plantImageFile) {
                formData.append("image", plantImageFile);
            }

            const data = await fetchWrapper("/api/v1/content/group-companies/plants", "POST", formData, true);

            if (data.success) {
                setPlants([...plants, data.data]);
                setNewPlant({ name: "", company: "", address: "", image: "" });
                setPlantImageFile(null);
                setPlantImagePreview(null);
                showToast("Plant added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add plant", "error");
        } finally {
            setSavingPlant(false);
        }
    };

    const handleUpdatePlant = async (id) => {
        if (!editingPlant.name || !editingPlant.company || !editingPlant.address) {
            showToast("Please fill all required fields", "error");
            return;
        }

        setSavingPlant(true);
        try {
            const formData = new FormData();
            formData.append("name", editingPlant.name);
            formData.append("company", editingPlant.company);
            formData.append("address", editingPlant.address);
            if (plantImageFile) {
                formData.append("image", plantImageFile);
            }

            const data = await fetchWrapper(`/api/v1/content/group-companies/plants/${id}`, "PUT", formData, true);

            if (data.success) {
                setPlants(plants.map(p => p.id === id ? data.data : p));
                setEditingPlant(null);
                setPlantImageFile(null);
                setPlantImagePreview(null);
                showToast("Plant updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update plant", "error");
        } finally {
            setSavingPlant(false);
        }
    };

    const handleDeletePlant = async (id) => {
        if (plants.length <= 1) {
            showToast("At least one plant is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/group-companies/plants/${id}`, "DELETE");

            if (data.success) {
                setPlants(plants.filter(p => p.id !== id));
                showToast("Plant deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete plant", "error");
        }
    };

    // ==================== STATS HANDLERS ====================
    const handleStatIconSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image/GIF file", "error");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            showToast("Icon must be less than 2MB", "error");
            return;
        }

        setStatIconFile(file);
        setStatIconPreview(URL.createObjectURL(file));
    };

    const handleAddStat = async () => {
        if (!newStat.number || !newStat.label) {
            showToast("Please fill number and label", "error");
            return;
        }

        setSavingStat(true);
        try {
            const formData = new FormData();
            formData.append("number", newStat.number);
            formData.append("suffix", newStat.suffix || "");
            formData.append("label", newStat.label);
            if (statIconFile) {
                formData.append("icon", statIconFile);
            }

            const data = await fetchWrapper("/api/v1/content/group-companies/stats", "POST", formData, true);

            if (data.success) {
                setStats([...stats, data.data]);
                setNewStat({ icon: "", number: "", suffix: "", label: "" });
                setStatIconFile(null);
                setStatIconPreview(null);
                showToast("Stat added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add stat", "error");
        } finally {
            setSavingStat(false);
        }
    };

    const handleUpdateStat = async (id) => {
        if (!editingStat.number || !editingStat.label) {
            showToast("Please fill number and label", "error");
            return;
        }

        setSavingStat(true);
        try {
            const formData = new FormData();
            formData.append("number", editingStat.number);
            formData.append("suffix", editingStat.suffix || "");
            formData.append("label", editingStat.label);
            if (statIconFile) {
                formData.append("icon", statIconFile);
            }

            const data = await fetchWrapper(`/api/v1/content/group-companies/stats/${id}`, "PUT", formData, true);

            if (data.success) {
                setStats(stats.map(s => s.id === id ? data.data : s));
                setEditingStat(null);
                setStatIconFile(null);
                setStatIconPreview(null);
                showToast("Stat updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update stat", "error");
        } finally {
            setSavingStat(false);
        }
    };

    const handleDeleteStat = async (id) => {
        if (stats.length <= 1) {
            showToast("At least one stat is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/group-companies/stats/${id}`, "DELETE");

            if (data.success) {
                setStats(stats.filter(s => s.id !== id));
                showToast("Stat deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete stat", "error");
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
                    <h1 className="text-2xl font-bold text-gray-800">Group Companies</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage header text, plant locations, and statistics
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {[
                    { id: "header", label: "Header", icon: <MdOutlineTextFields size={18} /> },
                    { id: "plants", label: "Plants", icon: <BsBuildings size={18} /> },
                    { id: "stats", label: "Statistics", icon: <BiStats size={18} /> },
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
                                placeholder="Smarter Solutions For"
                            />
                        </div>

                        {/* Highlighted Title */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Highlighted Title <span className="text-pink-600">(Pink Color)</span>
                            </label>
                            <input
                                type="text"
                                value={headerData.highlightedTitle}
                                onChange={(e) => setHeaderData({ ...headerData, highlightedTitle: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Industries & People"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Description
                            </label>
                            <textarea
                                value={headerData.description}
                                onChange={(e) => setHeaderData({ ...headerData, description: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                placeholder="Enter section description..."
                            />
                        </div>

                        {/* Button Text */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Button Text
                            </label>
                            <input
                                type="text"
                                value={headerData.buttonText}
                                onChange={(e) => setHeaderData({ ...headerData, buttonText: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Explore More"
                            />
                        </div>

                        {/* Preview */}
                        <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                            <p className="text-xs text-gray-400 mb-2">Preview:</p>
                            <h3 className="text-xl font-bold text-gray-900">
                                {headerData.title}{" "}
                                <span className="text-pink-700">{headerData.highlightedTitle}</span>
                            </h3>
                            <p className="text-gray-600 text-sm mt-2">{headerData.description}</p>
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

            {/* ==================== PLANTS TAB ==================== */}
            {activeTab === "plants" && (
                <div className="space-y-6">
                    {/* Add New Plant */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Plant
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Plant Name *</label>
                                <input
                                    type="text"
                                    value={newPlant.name}
                                    onChange={(e) => setNewPlant({ ...newPlant, name: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., Pantnagar Plant"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Company Name *</label>
                                <input
                                    type="text"
                                    value={newPlant.company}
                                    onChange={(e) => setNewPlant({ ...newPlant, company: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., JAI HIND AUTO TECH INDUSTRIES"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Address *</label>
                                <textarea
                                    value={newPlant.address}
                                    onChange={(e) => setNewPlant({ ...newPlant, address: e.target.value })}
                                    rows={2}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Full address..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Plant Image</label>
                                <div className="flex items-center gap-4">
                                    {plantImagePreview ? (
                                        <div className="relative w-32 h-20 rounded-lg overflow-hidden">
                                            <img src={plantImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => { setPlantImageFile(null); setPlantImagePreview(null); }}
                                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => plantImageRef.current?.click()}
                                            className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-pink-400 hover:text-pink-600 transition"
                                        >
                                            <FiUpload size={18} />
                                            Upload Image
                                        </button>
                                    )}
                                    <input
                                        type="file"
                                        ref={plantImageRef}
                                        accept="image/*"
                                        onChange={handlePlantImageSelect}
                                        className="hidden"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleAddPlant}
                            disabled={savingPlant || !newPlant.name || !newPlant.company || !newPlant.address}
                            className="mt-4 flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {savingPlant ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            ) : (
                                <FiPlus size={18} />
                            )}
                            <span>Add Plant</span>
                        </button>
                    </div>

                    {/* Plants List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BsBuildings size={20} className="text-pink-600" />
                            Plants ({plants.length})
                        </h2>

                        <div className="space-y-4">
                            <AnimatePresence>
                                {plants.map((plant, index) => (
                                    <motion.div
                                        key={plant.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="flex flex-col md:flex-row gap-4 p-4 bg-gray-50 rounded-xl"
                                    >
                                        {/* Image */}
                                        <div className="w-full md:w-40 h-24 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                                            <img
                                                src={plant.image}
                                                alt={plant.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        {/* Content */}
                                        {editingPlant?.id === plant.id ? (
                                            <div className="flex-1 space-y-2">
                                                <input
                                                    type="text"
                                                    value={editingPlant.name}
                                                    onChange={(e) => setEditingPlant({ ...editingPlant, name: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                    placeholder="Plant Name"
                                                />
                                                <input
                                                    type="text"
                                                    value={editingPlant.company}
                                                    onChange={(e) => setEditingPlant({ ...editingPlant, company: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                    placeholder="Company Name"
                                                />
                                                <textarea
                                                    value={editingPlant.address}
                                                    onChange={(e) => setEditingPlant({ ...editingPlant, address: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                    rows={2}
                                                    placeholder="Address"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdatePlant(plant.id)}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm"
                                                    >
                                                        <FiCheck size={14} /> Save
                                                    </button>
                                                    <button
                                                        onClick={() => { setEditingPlant(null); setPlantImageFile(null); setPlantImagePreview(null); }}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex-1">
                                                <div className="flex items-start justify-between">
                                                    <div>
                                                        <span className="inline-block px-2 py-0.5 bg-pink-100 text-pink-600 text-xs font-medium rounded-full mb-1">
                                                            #{index + 1}
                                                        </span>
                                                        <h3 className="font-semibold text-gray-800">{plant.name}</h3>
                                                        <p className="text-sm text-pink-600 font-medium">{plant.company}</p>
                                                        <p className="text-sm text-gray-500 mt-1">{plant.address}</p>
                                                    </div>
                                                    <div className="flex gap-1">
                                                        <button
                                                            onClick={() => setEditingPlant(plant)}
                                                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                        >
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeletePlant(plant.id)}
                                                            className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                        >
                                                            <FiTrash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {plants.length === 0 && (
                                <div className="text-center py-8 text-gray-400">
                                    <BsBuildings size={40} className="mx-auto mb-2 opacity-50" />
                                    <p>No plants added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ==================== STATS TAB ==================== */}
            {activeTab === "stats" && (
                <div className="space-y-6">
                    {/* Add New Stat */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Statistic
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Number *</label>
                                <input
                                    type="text"
                                    value={newStat.number}
                                    onChange={(e) => setNewStat({ ...newStat, number: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., 31"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Suffix</label>
                                <input
                                    type="text"
                                    value={newStat.suffix}
                                    onChange={(e) => setNewStat({ ...newStat, suffix: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., +"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Label *</label>
                                <input
                                    type="text"
                                    value={newStat.label}
                                    onChange={(e) => setNewStat({ ...newStat, label: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., Years of Experience"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Icon (GIF)</label>
                                <div className="flex items-center gap-2">
                                    {statIconPreview ? (
                                        <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                                            <img src={statIconPreview} alt="Icon" className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => { setStatIconFile(null); setStatIconPreview(null); }}
                                                className="absolute -top-1 -right-1 bg-red-500 text-white p-0.5 rounded-full"
                                            >
                                                <FiX size={10} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => statIconRef.current?.click()}
                                            className="flex items-center gap-1 px-3 py-2 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-pink-400 hover:text-pink-600 transition text-sm"
                                        >
                                            <FiImage size={16} />
                                            Upload
                                        </button>
                                    )}
                                    <input
                                        type="file"
                                        ref={statIconRef}
                                        accept="image/*"
                                        onChange={handleStatIconSelect}
                                        className="hidden"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleAddStat}
                            disabled={savingStat || !newStat.number || !newStat.label}
                            className="mt-4 flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {savingStat ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            ) : (
                                <FiPlus size={18} />
                            )}
                            <span>Add Statistic</span>
                        </button>
                    </div>

                    {/* Stats Grid */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BiStats size={20} className="text-pink-600" />
                            Statistics ({stats.length}/6)
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <AnimatePresence>
                                {stats.map((stat, index) => (
                                    <motion.div
                                        key={stat.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="relative p-4 bg-gray-50 rounded-xl group"
                                    >
                                        {editingStat?.id === stat.id ? (
                                            <div className="space-y-2">
                                                <input
                                                    type="text"
                                                    value={editingStat.number}
                                                    onChange={(e) => setEditingStat({ ...editingStat, number: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                    placeholder="Number"
                                                />
                                                <input
                                                    type="text"
                                                    value={editingStat.suffix}
                                                    onChange={(e) => setEditingStat({ ...editingStat, suffix: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                    placeholder="Suffix (optional)"
                                                />
                                                <input
                                                    type="text"
                                                    value={editingStat.label}
                                                    onChange={(e) => setEditingStat({ ...editingStat, label: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                    placeholder="Label"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateStat(stat.id)}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm"
                                                    >
                                                        <FiCheck size={14} /> Save
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingStat(null)}
                                                        className="flex items-center gap-1 px-3 py-1.5 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden">
                                                        <img src={stat.icon} alt={stat.label} className="w-full h-full object-cover" />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-2xl font-bold text-gray-800">
                                                            {stat.number}{stat.suffix}
                                                        </h3>
                                                        <p className="text-sm text-pink-600 font-medium">{stat.label}</p>
                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                                                    <button
                                                        onClick={() => setEditingStat(stat)}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                    >
                                                        <FiEdit2 size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteStat(stat.id)}
                                                        className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                    >
                                                        <FiTrash2 size={14} />
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {stats.length === 0 && (
                                <div className="col-span-full text-center py-8 text-gray-400">
                                    <BiStats size={40} className="mx-auto mb-2 opacity-50" />
                                    <p>No statistics added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}