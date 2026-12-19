import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiLink, FiImage } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { RiProductHuntLine } from "react-icons/ri";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function LandingProductSection() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header"); // "header" | "divisions"

    // ==================== HEADER STATE ====================
    const [headerData, setHeaderData] = useState({
        subtitle: "Find your way to our",
        title: "Products & Solutions",
    });
    const [savingHeader, setSavingHeader] = useState(false);

    // ==================== DIVISIONS STATE ====================
    const [divisions, setDivisions] = useState([]);
    const [editingDivision, setEditingDivision] = useState(null);
    const [newDivision, setNewDivision] = useState({ title: "", description: "", link: "" });
    const [savingDivision, setSavingDivision] = useState(false);

    // Image management
    const [newImages, setNewImages] = useState([]);
    const [newImagePreviews, setNewImagePreviews] = useState([]);
    const imageInputRef = useRef(null);
    const editImageInputRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchProductData();
    }, []);

    const fetchProductData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/landing-products", "GET");

            if (data.success) {
                if (data.data.header) {
                    setHeaderData(data.data.header);
                }
                if (data.data.divisions) {
                    setDivisions(data.data.divisions);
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
            const data = await fetchWrapper("/api/v1/content/landing-products/header", "PUT", headerData);

            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // ==================== DIVISION HANDLERS ====================
    const handleImagesSelect = (e, isEditing = false) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        // Validate files
        const validFiles = files.filter(file => {
            if (!file.type.startsWith("image/")) {
                showToast(`${file.name} is not an image`, "error");
                return false;
            }
            if (file.size > 5 * 1024 * 1024) {
                showToast(`${file.name} exceeds 5MB limit`, "error");
                return false;
            }
            return true;
        });

        if (isEditing && editingDivision) {
            const currentCount = editingDivision.images?.length || 0;
            if (currentCount + validFiles.length > 10) {
                showToast("Maximum 10 images per division", "error");
                return;
            }
            // Store files for upload during save
            setEditingDivision({
                ...editingDivision,
                newImageFiles: [...(editingDivision.newImageFiles || []), ...validFiles],
                newImagePreviews: [
                    ...(editingDivision.newImagePreviews || []),
                    ...validFiles.map(f => URL.createObjectURL(f))
                ]
            });
        } else {
            if (newImages.length + validFiles.length > 10) {
                showToast("Maximum 10 images per division", "error");
                return;
            }
            setNewImages([...newImages, ...validFiles]);
            setNewImagePreviews([...newImagePreviews, ...validFiles.map(f => URL.createObjectURL(f))]);
        }
    };

    const handleRemoveNewImage = (index) => {
        setNewImages(newImages.filter((_, i) => i !== index));
        setNewImagePreviews(newImagePreviews.filter((_, i) => i !== index));
    };

    const handleRemoveEditImage = (index, isExisting = true) => {
        if (isExisting) {
            // Mark existing image for deletion
            setEditingDivision({
                ...editingDivision,
                images: editingDivision.images.filter((_, i) => i !== index),
                deletedImageIds: [...(editingDivision.deletedImageIds || []), editingDivision.images[index].id]
            });
        } else {
            // Remove from new uploads
            setEditingDivision({
                ...editingDivision,
                newImageFiles: editingDivision.newImageFiles.filter((_, i) => i !== index),
                newImagePreviews: editingDivision.newImagePreviews.filter((_, i) => i !== index)
            });
        }
    };

    const handleAddDivision = async () => {
        if (!newDivision.title || !newDivision.description) {
            showToast("Please fill title and description", "error");
            return;
        }

        if (divisions.length >= 6) {
            showToast("Maximum 6 divisions allowed", "error");
            return;
        }

        if (newImages.length === 0) {
            showToast("Please add at least one image", "error");
            return;
        }

        setSavingDivision(true);
        try {
            const formData = new FormData();
            formData.append("title", newDivision.title);
            formData.append("description", newDivision.description);
            formData.append("link", newDivision.link || "");
            newImages.forEach(file => {
                formData.append("images", file);
            });

            const data = await fetchWrapper("/api/v1/content/landing-products/divisions", "POST", formData, true);

            if (data.success) {
                setDivisions([...divisions, data.data]);
                setNewDivision({ title: "", description: "", link: "" });
                setNewImages([]);
                setNewImagePreviews([]);
                showToast("Division added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add division", "error");
        } finally {
            setSavingDivision(false);
        }
    };

    const handleUpdateDivision = async (id) => {
        if (!editingDivision.title || !editingDivision.description) {
            showToast("Please fill title and description", "error");
            return;
        }

        setSavingDivision(true);
        try {
            const formData = new FormData();
            formData.append("title", editingDivision.title);
            formData.append("description", editingDivision.description);
            formData.append("link", editingDivision.link || "");

            // Send existing image IDs to keep
            const keepImageIds = editingDivision.images?.map(img => img.id) || [];
            formData.append("keepImageIds", JSON.stringify(keepImageIds));

            // Send deleted image IDs
            if (editingDivision.deletedImageIds?.length > 0) {
                formData.append("deleteImageIds", JSON.stringify(editingDivision.deletedImageIds));
            }

            // Add new images
            if (editingDivision.newImageFiles?.length > 0) {
                editingDivision.newImageFiles.forEach(file => {
                    formData.append("images", file);
                });
            }

            const data = await fetchWrapper(`/api/v1/content/landing-products/divisions/${id}`, "PUT", formData, true);

            if (data.success) {
                setDivisions(divisions.map(d => d.id === id ? data.data : d));
                setEditingDivision(null);
                showToast("Division updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update division", "error");
        } finally {
            setSavingDivision(false);
        }
    };

    const handleDeleteDivision = async (id) => {
        if (divisions.length <= 1) {
            showToast("At least one division is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/landing-products/divisions/${id}`, "DELETE");

            if (data.success) {
                setDivisions(divisions.filter(d => d.id !== id));
                showToast("Division deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete division", "error");
        }
    };

    const handleEditStart = (division) => {
        setEditingDivision({
            ...division,
            newImageFiles: [],
            newImagePreviews: [],
            deletedImageIds: []
        });
    };

    const handleEditCancel = () => {
        setEditingDivision(null);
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
                    <h1 className="text-2xl font-bold text-gray-800">Our Products</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage product divisions and their images
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {[
                    { id: "header", label: "Header", icon: <MdOutlineTextFields size={18} /> },
                    { id: "divisions", label: "Product Divisions", icon: <RiProductHuntLine size={18} /> },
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
                                placeholder="Find your way to our"
                            />
                        </div>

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
                                placeholder="Products & Solutions"
                            />
                        </div>

                        {/* Preview */}
                        <div className="mt-6 p-4 bg-[#333333] rounded-xl">
                            <p className="text-xs text-gray-400 mb-2">Preview:</p>
                            <p className="text-white font-semibold">{headerData.subtitle}</p>
                            <h3 className="text-2xl font-bold text-slate-200">{headerData.title}</h3>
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

            {/* ==================== DIVISIONS TAB ==================== */}
            {activeTab === "divisions" && (
                <div className="space-y-6">
                    {/* Add New Division */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Division
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Title *</label>
                                    <input
                                        type="text"
                                        value={newDivision.title}
                                        onChange={(e) => setNewDivision({ ...newDivision, title: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., Engine Parts Division"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">Link</label>
                                    <input
                                        type="text"
                                        value={newDivision.link}
                                        onChange={(e) => setNewDivision({ ...newDivision, link: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                        placeholder="e.g., /our-products/engine-parts"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                                <textarea
                                    value={newDivision.description}
                                    onChange={(e) => setNewDivision({ ...newDivision, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Division description..."
                                />
                            </div>

                            {/* Images */}
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-2 block">
                                    Images * ({newImagePreviews.length}/10)
                                </label>
                                <div className="flex flex-wrap gap-3 mb-3">
                                    {newImagePreviews.map((preview, index) => (
                                        <div key={index} className="relative w-24 h-20 rounded-lg overflow-hidden group">
                                            <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => handleRemoveNewImage(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    ))}
                                    {newImagePreviews.length < 10 && (
                                        <button
                                            onClick={() => imageInputRef.current?.click()}
                                            className="w-24 h-20 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
                                        >
                                            <FiImage size={20} />
                                            <span className="text-xs mt-1">Add</span>
                                        </button>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    ref={imageInputRef}
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => handleImagesSelect(e, false)}
                                    className="hidden"
                                />
                                <p className="text-xs text-gray-400">Max 10 images per division, 5MB each</p>
                            </div>
                        </div>

                        <button
                            onClick={handleAddDivision}
                            disabled={savingDivision || !newDivision.title || !newDivision.description || newImages.length === 0}
                            className="mt-4 flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {savingDivision ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                            ) : (
                                <FiPlus size={18} />
                            )}
                            <span>Add Division</span>
                        </button>
                    </div>

                    {/* Divisions List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <RiProductHuntLine size={20} className="text-pink-600" />
                            Product Divisions ({divisions.length}/6)
                        </h2>

                        <div className="space-y-4">
                            <AnimatePresence>
                                {divisions.map((division, index) => (
                                    <motion.div
                                        key={division.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="p-4 bg-gray-50 rounded-xl"
                                    >
                                        {editingDivision?.id === division.id ? (
                                            /* Edit Mode */
                                            <div className="space-y-4">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <input
                                                        type="text"
                                                        value={editingDivision.title}
                                                        onChange={(e) => setEditingDivision({ ...editingDivision, title: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold"
                                                        placeholder="Title"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={editingDivision.link || ""}
                                                        onChange={(e) => setEditingDivision({ ...editingDivision, link: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                                        placeholder="Link"
                                                    />
                                                </div>
                                                <textarea
                                                    value={editingDivision.description}
                                                    onChange={(e) => setEditingDivision({ ...editingDivision, description: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                    rows={3}
                                                    placeholder="Description"
                                                />

                                                {/* Images */}
                                                <div>
                                                    <label className="text-sm font-medium text-gray-600 mb-2 block">
                                                        Images ({(editingDivision.images?.length || 0) + (editingDivision.newImagePreviews?.length || 0)}/10)
                                                    </label>
                                                    <div className="flex flex-wrap gap-2">
                                                        {/* Existing Images */}
                                                        {editingDivision.images?.map((img, i) => (
                                                            <div key={img.id} className="relative w-20 h-16 rounded-lg overflow-hidden group">
                                                                <img src={img.url} alt="" className="w-full h-full object-cover" />
                                                                <button
                                                                    onClick={() => handleRemoveEditImage(i, true)}
                                                                    className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                                                                >
                                                                    <FiX size={10} />
                                                                </button>
                                                            </div>
                                                        ))}
                                                        {/* New Image Previews */}
                                                        {editingDivision.newImagePreviews?.map((preview, i) => (
                                                            <div key={`new-${i}`} className="relative w-20 h-16 rounded-lg overflow-hidden group border-2 border-pink-400">
                                                                <img src={preview} alt="" className="w-full h-full object-cover" />
                                                                <button
                                                                    onClick={() => handleRemoveEditImage(i, false)}
                                                                    className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                                                                >
                                                                    <FiX size={10} />
                                                                </button>
                                                            </div>
                                                        ))}
                                                        {/* Add More Button */}
                                                        {((editingDivision.images?.length || 0) + (editingDivision.newImagePreviews?.length || 0)) < 10 && (
                                                            <button
                                                                onClick={() => editImageInputRef.current?.click()}
                                                                className="w-20 h-16 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-pink-400 hover:text-pink-600 transition text-xs"
                                                            >
                                                                <FiPlus size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <input
                                                        type="file"
                                                        ref={editImageInputRef}
                                                        accept="image/*"
                                                        multiple
                                                        onChange={(e) => handleImagesSelect(e, true)}
                                                        className="hidden"
                                                    />
                                                </div>

                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateDivision(division.id)}
                                                        disabled={savingDivision}
                                                        className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingDivision ? (
                                                            <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                                                        ) : (
                                                            <FiCheck size={14} />
                                                        )}
                                                        Save
                                                    </button>
                                                    <button
                                                        onClick={handleEditCancel}
                                                        className="flex items-center gap-1 px-4 py-2 bg-gray-500 text-white rounded-lg text-sm"
                                                    >
                                                        <FiX size={14} /> Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            /* View Mode */
                                            <div>
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <span className="inline-block px-2 py-0.5 bg-pink-100 text-pink-600 text-xs font-medium rounded-full mb-1">
                                                            #{index + 1}
                                                        </span>
                                                        <h3 className="font-semibold text-gray-800">{division.title}</h3>
                                                        {division.link && (
                                                            <p className="text-xs text-pink-600 flex items-center gap-1 mt-1">
                                                                <FiLink size={10} />
                                                                {division.link}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="flex gap-1">
                                                        <button
                                                            onClick={() => handleEditStart(division)}
                                                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                        >
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteDivision(division.id)}
                                                            className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                        >
                                                            <FiTrash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                                    {division.description}
                                                </p>

                                                {/* Images Grid */}
                                                <div className="flex flex-wrap gap-2">
                                                    {division.images?.slice(0, 5).map((img, i) => (
                                                        <div key={img.id} className="w-16 h-14 rounded-lg overflow-hidden bg-gray-200">
                                                            <img src={img.url} alt="" className="w-full h-full object-cover" />
                                                        </div>
                                                    ))}
                                                    {division.images?.length > 5 && (
                                                        <div className="w-16 h-14 rounded-lg bg-gray-200 flex items-center justify-center text-gray-500 text-sm font-medium">
                                                            +{division.images.length - 5}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {divisions.length === 0 && (
                                <div className="text-center py-8 text-gray-400">
                                    <RiProductHuntLine size={40} className="mx-auto mb-2 opacity-50" />
                                    <p>No product divisions added yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}