import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage, FiCalendar } from "react-icons/fi";
import { MdOutlineTextFields } from "react-icons/md";
import { BsNewspaper } from "react-icons/bs";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function MediaCoverageSection() {
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header"); // "header" | "media"

    // ==================== HEADER STATE ====================
    const [headerData, setHeaderData] = useState({
        title: "News & Media Coverage",
        subtitle: "A glimpse of our presence in media — celebrating innovation, sustainability, and growth.",
    });
    const [savingHeader, setSavingHeader] = useState(false);

    // ==================== MEDIA ENTRIES STATE ====================
    const [mediaEntries, setMediaEntries] = useState([]);
    const [editingEntry, setEditingEntry] = useState(null);
    const [newEntry, setNewEntry] = useState({ month: "", description: "" });
    const [newImages, setNewImages] = useState([]);
    const [newImagePreviews, setNewImagePreviews] = useState([]);
    const [savingEntry, setSavingEntry] = useState(false);
    const imageInputRef = useRef(null);
    const editImageInputRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchMediaData();
    }, []);

    const fetchMediaData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/media-coverage", "GET");

            if (data.success) {
                if (data.data.header) {
                    setHeaderData(data.data.header);
                }
                if (data.data.entries) {
                    setMediaEntries(data.data.entries);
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
        if (!headerData.title) {
            showToast("Please enter a title", "error");
            return;
        }

        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/media-coverage/header", "PUT", headerData);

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
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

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

        if (isEditing && editingEntry) {
            const currentCount = editingEntry.images?.length || 0;
            const newCount = editingEntry.newImageFiles?.length || 0;
            if (currentCount + newCount + validFiles.length > 5) {
                showToast("Maximum 5 images per entry", "error");
                return;
            }
            setEditingEntry({
                ...editingEntry,
                newImageFiles: [...(editingEntry.newImageFiles || []), ...validFiles],
                newImagePreviews: [
                    ...(editingEntry.newImagePreviews || []),
                    ...validFiles.map(f => URL.createObjectURL(f))
                ]
            });
        } else {
            if (newImages.length + validFiles.length > 5) {
                showToast("Maximum 5 images per entry", "error");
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
            setEditingEntry({
                ...editingEntry,
                images: editingEntry.images.filter((_, i) => i !== index),
                deletedImageIds: [...(editingEntry.deletedImageIds || []), editingEntry.images[index].id]
            });
        } else {
            setEditingEntry({
                ...editingEntry,
                newImageFiles: editingEntry.newImageFiles.filter((_, i) => i !== index),
                newImagePreviews: editingEntry.newImagePreviews.filter((_, i) => i !== index)
            });
        }
    };

    // ==================== ENTRY HANDLERS ====================
    const handleAddEntry = async () => {
        if (!newEntry.month || !newEntry.description) {
            showToast("Please fill month and description", "error");
            return;
        }

        if (newImages.length === 0) {
            showToast("Please add at least one image", "error");
            return;
        }

        if (mediaEntries.length >= 20) {
            showToast("Maximum 20 media entries allowed", "error");
            return;
        }

        setSavingEntry(true);
        try {
            const formData = new FormData();
            formData.append("month", newEntry.month);
            formData.append("description", newEntry.description);
            newImages.forEach(file => {
                formData.append("images", file);
            });

            const data = await fetchWrapper("/api/v1/content/media-coverage/entries", "POST", formData, true);

            if (data.success) {
                setMediaEntries([data.data, ...mediaEntries]);
                setNewEntry({ month: "", description: "" });
                setNewImages([]);
                setNewImagePreviews([]);
                showToast("Media entry added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add entry", "error");
        } finally {
            setSavingEntry(false);
        }
    };

    const handleUpdateEntry = async (id) => {
        if (!editingEntry.month || !editingEntry.description) {
            showToast("Please fill month and description", "error");
            return;
        }

        const totalImages = (editingEntry.images?.length || 0) + (editingEntry.newImageFiles?.length || 0);
        if (totalImages === 0) {
            showToast("At least one image is required", "error");
            return;
        }

        setSavingEntry(true);
        try {
            const formData = new FormData();
            formData.append("month", editingEntry.month);
            formData.append("description", editingEntry.description);

            // Send existing image IDs to keep
            const keepImageIds = editingEntry.images?.map(img => img.id) || [];
            formData.append("keepImageIds", JSON.stringify(keepImageIds));

            // Send deleted image IDs
            if (editingEntry.deletedImageIds?.length > 0) {
                formData.append("deleteImageIds", JSON.stringify(editingEntry.deletedImageIds));
            }

            // Add new images
            if (editingEntry.newImageFiles?.length > 0) {
                editingEntry.newImageFiles.forEach(file => {
                    formData.append("images", file);
                });
            }

            const data = await fetchWrapper(`/api/v1/content/media-coverage/entries/${id}`, "PUT", formData, true);

            if (data.success) {
                setMediaEntries(mediaEntries.map(e => e.id === id ? data.data : e));
                setEditingEntry(null);
                showToast("Entry updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update entry", "error");
        } finally {
            setSavingEntry(false);
        }
    };

    const handleDeleteEntry = async (id) => {
        if (mediaEntries.length <= 1) {
            showToast("At least one media entry is required", "error");
            return;
        }

        try {
            const data = await fetchWrapper(`/api/v1/content/media-coverage/entries/${id}`, "DELETE");

            if (data.success) {
                setMediaEntries(mediaEntries.filter(e => e.id !== id));
                showToast("Entry deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete entry", "error");
        }
    };

    const handleEditStart = (entry) => {
        setEditingEntry({
            ...entry,
            newImageFiles: [],
            newImagePreviews: [],
            deletedImageIds: []
        });
    };

    const handleEditCancel = () => {
        setEditingEntry(null);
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
                    <h1 className="text-2xl font-bold text-gray-800">Media Coverage</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Manage news and media coverage entries
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
                {[
                    { id: "header", label: "Header", icon: <MdOutlineTextFields size={18} /> },
                    { id: "media", label: "Media Entries", icon: <BsNewspaper size={18} /> },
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
                                placeholder="News & Media Coverage"
                            />
                        </div>

                        {/* Subtitle */}
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                                Subtitle
                            </label>
                            <textarea
                                value={headerData.subtitle}
                                onChange={(e) => setHeaderData({ ...headerData, subtitle: e.target.value })}
                                rows={2}
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                placeholder="A glimpse of our presence in media..."
                            />
                        </div>

                        {/* Preview */}
                        <div className="mt-6 p-6 bg-blue-50 rounded-xl text-center">
                            <h3 className="text-2xl font-bold text-blue-950 mb-2">{headerData.title || "Section Title"}</h3>
                            <p className="text-gray-700">{headerData.subtitle || "Subtitle text..."}</p>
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

            {/* ==================== MEDIA ENTRIES TAB ==================== */}
            {activeTab === "media" && (
                <div className="space-y-6">
                    {/* Add New Entry */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" />
                            Add New Media Entry
                        </h2>

                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-600 mb-1 block">
                                        Month / Year *
                                    </label>
                                    <div className="relative">
                                        <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input
                                            type="text"
                                            value={newEntry.month}
                                            onChange={(e) => setNewEntry({ ...newEntry, month: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition"
                                            placeholder="e.g., January 2026"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-1 block">
                                    Description *
                                </label>
                                <textarea
                                    value={newEntry.description}
                                    onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition resize-none"
                                    placeholder="Brief description of the media coverage..."
                                />
                            </div>

                            {/* Images */}
                            <div>
                                <label className="text-sm font-medium text-gray-600 mb-2 block">
                                    Images * ({newImagePreviews.length}/5)
                                </label>
                                <div className="flex flex-wrap gap-3 mb-3">
                                    {newImagePreviews.map((preview, index) => (
                                        <div key={index} className="relative w-28 h-20 rounded-lg overflow-hidden group">
                                            <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => handleRemoveNewImage(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    ))}
                                    {newImagePreviews.length < 5 && (
                                        <button
                                            onClick={() => imageInputRef.current?.click()}
                                            className="w-28 h-20 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-pink-400 hover:text-pink-600 transition"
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
                                    onChange={(e) => handleImageSelect(e, false)}
                                    className="hidden"
                                />
                                <p className="text-xs text-gray-400">Recommended: 2 images per entry, landscape orientation</p>
                            </div>

                            <button
                                onClick={handleAddEntry}
                                disabled={savingEntry || !newEntry.month || !newEntry.description || newImages.length === 0}
                                className="flex items-center justify-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {savingEntry ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                ) : (
                                    <FiPlus size={18} />
                                )}
                                <span>Add Entry</span>
                            </button>
                        </div>
                    </div>

                    {/* Media Entries List */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BsNewspaper size={20} className="text-pink-600" />
                            Media Entries ({mediaEntries.length}/20)
                        </h2>

                        <div className="space-y-4">
                            <AnimatePresence>
                                {mediaEntries.map((entry, index) => (
                                    <motion.div
                                        key={entry.id}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="p-4 bg-gray-50 rounded-xl"
                                    >
                                        {editingEntry?.id === entry.id ? (
                                            /* Edit Mode */
                                            <div className="space-y-4">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <input
                                                        type="text"
                                                        value={editingEntry.month}
                                                        onChange={(e) => setEditingEntry({ ...editingEntry, month: e.target.value })}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold"
                                                        placeholder="Month / Year"
                                                    />
                                                </div>
                                                <textarea
                                                    value={editingEntry.description}
                                                    onChange={(e) => setEditingEntry({ ...editingEntry, description: e.target.value })}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                                                    rows={3}
                                                    placeholder="Description"
                                                />

                                                {/* Images */}
                                                <div>
                                                    <label className="text-sm font-medium text-gray-600 mb-2 block">
                                                        Images ({(editingEntry.images?.length || 0) + (editingEntry.newImagePreviews?.length || 0)}/5)
                                                    </label>
                                                    <div className="flex flex-wrap gap-2">
                                                        {/* Existing Images */}
                                                        {editingEntry.images?.map((img, i) => (
                                                            <div key={img.id} className="relative w-24 h-18 rounded-lg overflow-hidden group">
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
                                                        {editingEntry.newImagePreviews?.map((preview, i) => (
                                                            <div key={`new-${i}`} className="relative w-24 h-18 rounded-lg overflow-hidden group border-2 border-pink-400">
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
                                                        {((editingEntry.images?.length || 0) + (editingEntry.newImagePreviews?.length || 0)) < 5 && (
                                                            <button
                                                                onClick={() => editImageInputRef.current?.click()}
                                                                className="w-24 h-18 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-pink-400 hover:text-pink-600 transition text-xs"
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
                                                        onChange={(e) => handleImageSelect(e, true)}
                                                        className="hidden"
                                                    />
                                                </div>

                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleUpdateEntry(entry.id)}
                                                        disabled={savingEntry}
                                                        className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm disabled:opacity-50"
                                                    >
                                                        {savingEntry ? (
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
                                                        <h3 className="font-bold text-lg text-pink-700">{entry.month}</h3>
                                                    </div>
                                                    <div className="flex gap-1">
                                                        <button
                                                            onClick={() => handleEditStart(entry)}
                                                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                        >
                                                            <FiEdit2 size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteEntry(entry.id)}
                                                            className="p-2 text-red-500 hover:bg-red-100 rounded-lg transition"
                                                        >
                                                            <FiTrash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <p className="text-sm text-gray-600 mb-3">{entry.description}</p>

                                                {/* Images Grid */}
                                                <div className="flex flex-wrap gap-2">
                                                    {entry.images?.map((img, i) => (
                                                        <div key={img.id} className="w-28 h-20 rounded-lg overflow-hidden bg-gray-200">
                                                            <img src={img.url} alt="" className="w-full h-full object-cover" />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {mediaEntries.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <BsNewspaper size={48} className="mx-auto mb-3 opacity-50" />
                                    <p>No media entries added yet</p>
                                    <p className="text-sm mt-1">Add news and media coverage to showcase</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}