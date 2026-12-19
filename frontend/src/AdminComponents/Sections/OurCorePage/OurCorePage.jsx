import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { BsGear } from "react-icons/bs";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function OurCorePage() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header"); // "header" | "equipment"

    // ==================== HEADER STATE ====================
    const [headerData, setHeaderData] = useState({
        title: "Our Core Strength",
        description: "Our state-of-the-art infrastructure and precision machinery empower us to deliver excellence. Each unit of equipment symbolizes our commitment to quality, innovation, and reliability.",
    });
    const [savingHeader, setSavingHeader] = useState(false);

    // ==================== EQUIPMENT STATE ====================
    const [equipment, setEquipment] = useState([]);
    const [editingEquipment, setEditingEquipment] = useState(null);
    const [newEquipment, setNewEquipment] = useState({ name: "", description: "" });
    const [newImage, setNewImage] = useState(null);
    const [newImagePreview, setNewImagePreview] = useState("");
    const [savingEquipment, setSavingEquipment] = useState(false);
    const imageInputRef = useRef(null);
    const editImageInputRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchOurCoreData();
    }, []);

    const fetchOurCoreData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-core", "GET");

            if (data.success) {
                if (data.data.header) {
                    setHeaderData(data.data.header);
                }
                if (data.data.equipment) {
                    setEquipment(data.data.equipment);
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
        if (!headerData.title || !headerData.description) {
            showToast("Please fill all fields", "error");
            return;
        }

        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/our-core/header", "PUT", headerData);

            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // ==================== IMAGE HANDLERS ====================
    const handleImageSelect = (e, isEditing = false) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("Please select an image file", "error");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast("Image size should be less than 5MB", "error");
            return;
        }

        if (isEditing && editingEquipment) {
            setEditingEquipment({
                ...editingEquipment,
                newImage: file,
                newImagePreview: URL.createObjectURL(file),
            });
        } else {
            setNewImage(file);
            setNewImagePreview(URL.createObjectURL(file));
        }
    };

    const handleRemoveNewImage = () => {
        setNewImage(null);
        setNewImagePreview("");
    };

    // ==================== EQUIPMENT HANDLERS ====================
    const handleAddEquipment = async () => {
        if (!newEquipment.name || !newEquipment.description) {
            showToast("Please fill name and description", "error");
            return;
        }

        if (!newImage) {
            showToast("Please add an image", "error");
            return;
        }

        if (equipment.length >= 30) {
            showToast("Maximum 30 equipment items allowed", "error");
            return;
        }

        setSavingEquipment(true);
        try {
            const formData = new FormData();
            formData.append("name", newEquipment.name);
            formData.append("description", newEquipment.description);
            formData.append("image", newImage);

            const data = await fetchWrapper("/api/v1/content/our-core/equipment", "POST", formData, true);

            if (data.success) {
                setEquipment([...equipment, data.data]);
                setNewEquipment({ name: "", description: "" });
                setNewImage(null);
                setNewImagePreview("");
                showToast("Equipment added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add equipment", "error");
        } finally {
            setSavingEquipment(false);
        }
    };

    const handleUpdateEquipment = async (id) => {
        if (!editingEquipment.name || !editingEquipment.description) {
            showToast("Please fill name and description", "error");
            return;
        }

        setSavingEquipment(true);
        try {
            const formData = new FormData();
            formData.append("name", editingEquipment.name);
            formData.append("description", editingEquipment.description);

            if (editingEquipment.newImage) {
                formData.append("image", editingEquipment.newImage);
            }

            const data = await fetchWrapper(`/api/v1/content/our-core/equipment/${id}`, "PUT", formData, true);

            if (data.success) {
                setEquipment(equipment.map(e => e.id === id ? data.data : e));
                setEditingEquipment(null);
                showToast("Equipment updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update equipment", "error");
        } finally {
            setSavingEquipment(false);
        }
    };

    const handleDeleteEquipment = async (id) => {
        if (equipment.length <= 1) {
            showToast("At least one equipment item is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/our-core/equipment/${id}`, "DELETE");

            if (data.success) {
                setEquipment(equipment.filter(e => e.id !== id));
                showToast("Equipment deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete equipment", "error");
        }
    };

    const handleEditStart = (item) => {
        setEditingEquipment({
            ...item,
            newImage: null,
            newImagePreview: "",
        });
    };

    const handleEditCancel = () => {
        setEditingEquipment(null);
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
                    <h1 className="text-2xl font-bold text-gray-800">Our Core Strength</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage machinery and equipment showcase
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {[
                    { id: "header", label: "Header", icon: <MdOutlineTextFields size={18} /> },
                    { id: "equipment", label: "Equipment", icon: <BsGear size={18} /> },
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
                                Section Title *
                            </label>
                            <input
                                type="text"
                                value={headerData.title}
                                onChange={(e) => setHeaderData({ ...headerData, title: e.target.value })}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                placeholder="Our Core Strength"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Description *
                            </label>
                            <textarea
                                value={headerData.description}
                                onChange={(e) => setHeaderData({ ...headerData, description: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                placeholder="Description about your infrastructure..."
                            />
                        </div>

                        {/* Preview */}
                        <div className="mt-6 p-6 bg-linear-to-b from-gray-200 to-white rounded-xl text-center">
                            <h3 className="text-2xl font-bold text-slate-800 mb-3">{headerData.title || "Section Title"}</h3>
                            <p className="text-slate-700">{headerData.description || "Description..."}</p>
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

            {/* ==================== EQUIPMENT TAB ==================== */}
            {activeTab === "equipment" && (
                <div className="space-y-6">
                    {/* Add New Equipment */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Equipment
                        </h2>

                        <div className="space-y-4">
                            {/* Name */}
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">
                                    Equipment Name *
                                </label>
                                <input
                                    type="text"
                                    value={newEquipment.name}
                                    onChange={(e) => setNewEquipment({ ...newEquipment, name: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                    placeholder="e.g., Injection Moulding"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">
                                    Description *
                                </label>
                                <textarea
                                    value={newEquipment.description}
                                    onChange={(e) => setNewEquipment({ ...newEquipment, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Description of the equipment..."
                                />
                            </div>

                            {/* Image */}
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-2 block">
                                    Equipment Image *
                                </label>
                                {newImagePreview ? (
                                    <div className="relative w-48 h-32 rounded-xl overflow-hidden group">
                                        <img src={newImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        <button
                                            onClick={handleRemoveNewImage}
                                            className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                                        >
                                            <FiX size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => imageInputRef.current?.click()}
                                        className="flex flex-col items-center justify-center w-48 h-32 border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
                                    >
                                        <FiImage size={24} />
                                        <span className="text-xs mt-2">Select Image</span>
                                    </button>
                                )}
                                <input
                                    type="file"
                                    ref={imageInputRef}
                                    accept="image/*"
                                    onChange={(e) => handleImageSelect(e, false)}
                                    className="hidden"
                                />
                                <p className="text-xs text-gray-400 mt-2">Recommended: Landscape, max 5MB</p>
                            </div>

                            <button
                                onClick={handleAddEquipment}
                                disabled={savingEquipment || !newEquipment.name || !newEquipment.description || !newImage}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingEquipment ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                    <FiPlus size={18} />
                                )}
                                <span>Add Equipment</span>
                            </button>
                        </div>
                    </div>

                    {/* Equipment List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BsGear size={20} className="text-pink-600" />
                            Equipment List ({equipment.length}/30)
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <AnimatePresence>
                                {equipment.map((item, index) => (
                                    <motion.div
                                        key={item.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-gray-50 rounded-xl overflow-hidden"
                                    >
                                        {editingEquipment?.id === item.id ? (
                                            /* Edit Mode */
                                            <div className="p-4 space-y-3">
                                                {/* Edit Image */}
                                                <div className="relative w-full h-36 rounded-lg overflow-hidden bg-gray-200">
                                                    <img
                                                        src={editingEquipment.newImagePreview || editingEquipment.image}
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <button
                                                        onClick={() => editImageInputRef.current?.click()}
                                                        className="absolute bottom-2 right-2 bg-white/90 text-gray-700 p-2 rounded-lg hover:bg-white transition"
                                                    >
                                                        <FiUpload size={14} />
                                                    </button>
                                                    <input
                                                        type="file"
                                                        ref={editImageInputRef}
                                                        accept="image/*"
                                                        onChange={(e) => handleImageSelect(e, true)}
                                                        className="hidden"
                                                    />
                                                </div>

                                                <input
                                                    type="text"
                                                    value={editingEquipment.name}
                                                    onChange={(e) => setEditingEquipment({ ...editingEquipment, name: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold"
                                                    placeholder="Equipment Name"
                                                />

                                                <textarea
                                                    value={editingEquipment.description}
                                                    onChange={(e) => setEditingEquipment({ ...editingEquipment, description: e.target.value })}
                                                    rows={3}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                    placeholder="Description"
                                                />

                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateEquipment(item.id)}
                                                        disabled={savingEquipment}
                                                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingEquipment ? (
                                                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                        ) : (
                                                            <FiCheck size={14} />
                                                        )}
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={handleEditCancel}
                                                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            /* View Mode */
                                            <>
                                                <div className="relative h-56 bg-gray-200">
                                                    <img
                                                        src={item.image}
                                                        alt={item.name}
                                                        className="w-full h-full object-fill"
                                                    />
                                                    <span className="absolute top-2 left-2 px-2 py-1 bg-black/60 text-white text-xs font-medium rounded">
                                                        #{index + 1}
                                                    </span>
                                                </div>
                                                <div className="p-4">
                                                    <div className="flex items-start justify-between mb-2">
                                                        <h3 className="font-semibold text-pink-700">{item.name}</h3>
                                                        <div className="flex gap-1 shrink-0">
                                                            <button
                                                                onClick={() => handleEditStart(item)}
                                                                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                            >
                                                                <FiEdit2 size={14} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteEquipment(item.id)}
                                                                className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                            >
                                                                <FiTrash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p className="text-xs text-gray-600 line-clamp-3">{item.description}</p>
                                                </div>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {equipment.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-400">
                                    <BsGear size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No equipment added yet</p>
                                    <p className="text-sm mt-1">Add machinery and equipment to showcase</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}