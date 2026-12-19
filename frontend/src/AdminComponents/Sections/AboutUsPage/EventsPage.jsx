import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUpload, FiPlus, FiTrash2, FiEdit2, FiSave, FiX, FiCheck, FiImage } from "react-icons/fi";
import { BsImages, BsCardImage } from "react-icons/bs";
import { useToast } from "../../../Utility/ToastProvider";
import { fetchWrapper } from "../../../Utility/fetchWrapper";

export default function EventsPage() {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("header");

    // ==================== STATE ====================
    const [header, setHeader] = useState({ title: "Moments That Define Us", description: "" });
    const [gallery, setGallery] = useState([]);

    // Form states
    const [newImage, setNewImage] = useState(null);
    const [newImagePreview, setNewImagePreview] = useState("");
    const [newCaption, setNewCaption] = useState("");

    // Bulk upload
    const [bulkImages, setBulkImages] = useState([]);
    const [bulkPreviews, setBulkPreviews] = useState([]);
    const [bulkCaptions, setBulkCaptions] = useState([]);

    // Edit states
    const [editingImage, setEditingImage] = useState(null);
    const [editingImageFile, setEditingImageFile] = useState(null);
    const [editingImagePreview, setEditingImagePreview] = useState("");

    // Saving states
    const [savingHeader, setSavingHeader] = useState(false);
    const [savingImage, setSavingImage] = useState(false);
    const [savingBulk, setSavingBulk] = useState(false);

    // Refs
    const newImageRef = useRef(null);
    const editImageRef = useRef(null);
    const bulkImageRef = useRef(null);

    // ==================== FETCH DATA ====================
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await fetchWrapper("/api/v1/content/events", "GET");
            if (data.success) {
                setHeader(data.data.header);
                setGallery(data.data.gallery);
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

        if (type === "new") {
            setNewImage(file);
            setNewImagePreview(preview);
        } else if (type === "edit") {
            setEditingImageFile(file);
            setEditingImagePreview(preview);
        }
    };

    const handleBulkSelect = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        const validFiles = files.filter(f => f.type.startsWith("image/") && f.size <= 10 * 1024 * 1024);

        if (validFiles.length !== files.length) {
            showToast(`${files.length - validFiles.length} files were skipped (invalid type or too large)`, "warning");
        }

        if (validFiles.length === 0) return;

        const previews = validFiles.map(f => URL.createObjectURL(f));
        const captions = validFiles.map(() => "");

        setBulkImages(validFiles);
        setBulkPreviews(previews);
        setBulkCaptions(captions);
    };

    // Header
    const handleSaveHeader = async () => {
        if (!header.title || !header.description) {
            showToast("Title and description are required", "error");
            return;
        }
        setSavingHeader(true);
        try {
            const data = await fetchWrapper("/api/v1/content/events/header", "PUT", header);
            if (data.success) {
                showToast("Header updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update header", "error");
        } finally {
            setSavingHeader(false);
        }
    };

    // Add Single Image
    const handleAddImage = async () => {
        if (!newImage) {
            showToast("Please select an image", "error");
            return;
        }
        if (!newCaption.trim()) {
            showToast("Caption is required", "error");
            return;
        }
        if (gallery.length >= 100) {
            showToast("Maximum 100 images allowed", "error");
            return;
        }

        setSavingImage(true);
        try {
            const formData = new FormData();
            formData.append("image", newImage);
            formData.append("caption", newCaption);

            const data = await fetchWrapper("/api/v1/content/events/gallery", "POST", formData, true);
            if (data.success) {
                setGallery([...gallery, data.data]);
                setNewImage(null);
                setNewImagePreview("");
                setNewCaption("");
                showToast("Image added successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to add image", "error");
        } finally {
            setSavingImage(false);
        }
    };

    // Bulk Upload
    const handleBulkUpload = async () => {
        if (bulkImages.length === 0) {
            showToast("Please select images", "error");
            return;
        }

        // Check if all captions are filled
        const emptyCaptions = bulkCaptions.filter(c => !c.trim()).length;
        if (emptyCaptions > 0) {
            showToast(`Please fill all ${emptyCaptions} empty captions`, "error");
            return;
        }

        setSavingBulk(true);
        try {
            const formData = new FormData();
            bulkImages.forEach((img) => {
                formData.append("images", img);
            });
            formData.append("captions", JSON.stringify(bulkCaptions));

            const data = await fetchWrapper("/api/v1/content/events/gallery/bulk", "POST", formData, true);
            if (data.success) {
                setGallery([...gallery, ...data.data]);
                setBulkImages([]);
                setBulkPreviews([]);
                setBulkCaptions([]);
                showToast(data.message, "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to upload images", "error");
        } finally {
            setSavingBulk(false);
        }
    };

    // Update Image
    const handleUpdateImage = async (id) => {
        if (!editingImage.caption.trim()) {
            showToast("Caption is required", "error");
            return;
        }

        setSavingImage(true);
        try {
            const formData = new FormData();
            formData.append("caption", editingImage.caption);
            if (editingImageFile) {
                formData.append("image", editingImageFile);
            }

            const data = await fetchWrapper(`/api/v1/content/events/gallery/${id}`, "PUT", formData, true);
            if (data.success) {
                setGallery(gallery.map(img => img.id === id ? data.data : img));
                setEditingImage(null);
                setEditingImageFile(null);
                setEditingImagePreview("");
                showToast("Image updated successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to update image", "error");
        } finally {
            setSavingImage(false);
        }
    };

    // Delete Image
    const handleDeleteImage = async (id) => {
        try {
            const data = await fetchWrapper(`/api/v1/content/events/gallery/${id}`, "DELETE");
            if (data.success) {
                setGallery(gallery.filter(img => img.id !== id));
                showToast("Image deleted successfully", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to delete image", "error");
        }
    };

    // Clear bulk selection
    const clearBulkSelection = () => {
        setBulkImages([]);
        setBulkPreviews([]);
        setBulkCaptions([]);
    };

    // Remove single bulk image
    const removeBulkImage = (index) => {
        setBulkImages(bulkImages.filter((_, i) => i !== index));
        setBulkPreviews(bulkPreviews.filter((_, i) => i !== index));
        setBulkCaptions(bulkCaptions.filter((_, i) => i !== index));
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
        { id: "header", label: "Page Header", icon: <BsCardImage size={18} /> },
        { id: "gallery", label: "Gallery", icon: <BsImages size={18} /> },
    ];

    return (
        <div className="p-4 w-full mx-auto">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Events & Gallery</h1>
                <p className="text-gray-500 text-sm mt-1">Manage events page and gallery images</p>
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
                                placeholder="Moments That Define Us"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-600 mb-1 block">Description *</label>
                            <textarea
                                value={header.description}
                                onChange={(e) => setHeader({ ...header, description: e.target.value })}
                                rows={4}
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

            {/* ==================== GALLERY TAB ==================== */}
            {activeTab === "gallery" && (
                <div className="space-y-6">
                    {/* Add Single Image */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <FiPlus size={20} className="text-pink-600" /> Add Single Image
                        </h2>
                        <div className="flex flex-wrap gap-4 items-end">
                            <div>
                                {newImagePreview ? (
                                    <div className="relative w-32 h-24 rounded-xl overflow-hidden bg-gray-200">
                                        <img src={newImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        <button onClick={() => { setNewImage(null); setNewImagePreview(""); }} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={12} /></button>
                                    </div>
                                ) : (
                                    <button onClick={() => newImageRef.current?.click()} className="w-32 h-24 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400">
                                        <FiUpload size={20} /><span className="text-xs mt-1">Select Image</span>
                                    </button>
                                )}
                                <input type="file" ref={newImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "new")} className="hidden" />
                            </div>
                            <div className="flex-1 min-w-50">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">Caption *</label>
                                <input
                                    type="text"
                                    value={newCaption}
                                    onChange={(e) => setNewCaption(e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl"
                                    placeholder="Event caption..."
                                />
                            </div>
                            <button onClick={handleAddImage} disabled={savingImage || !newImage || !newCaption.trim()} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                                {savingImage ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> : <FiPlus size={18} />}
                                Add Image
                            </button>
                        </div>
                    </div>

                    {/* Bulk Upload */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <BsImages size={20} className="text-pink-600" /> Bulk Upload
                        </h2>

                        {bulkImages.length === 0 ? (
                            <div>
                                <button onClick={() => bulkImageRef.current?.click()} className="w-full h-32 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400 hover:border-pink-400 hover:text-pink-600 transition">
                                    <FiUpload size={32} />
                                    <span className="mt-2">Click to select multiple images</span>
                                    <span className="text-xs mt-1">(Max 20 at a time)</span>
                                </button>
                                <input type="file" ref={bulkImageRef} accept="image/*" multiple onChange={handleBulkSelect} className="hidden" />
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">{bulkImages.length} images selected</span>
                                    <button onClick={clearBulkSelection} className="text-red-500 text-sm hover:underline">Clear All</button>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {bulkPreviews.map((preview, index) => (
                                        <div key={index} className="relative">
                                            <div className="relative w-full h-24 rounded-lg overflow-hidden bg-gray-200">
                                                <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                                                <button onClick={() => removeBulkImage(index)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5"><FiX size={10} /></button>
                                            </div>
                                            <input
                                                type="text"
                                                value={bulkCaptions[index]}
                                                onChange={(e) => {
                                                    const newCaptions = [...bulkCaptions];
                                                    newCaptions[index] = e.target.value;
                                                    setBulkCaptions(newCaptions);
                                                }}
                                                className="w-full mt-1 px-2 py-1 text-xs border border-gray-200 rounded-lg"
                                                placeholder="Caption..."
                                            />
                                        </div>
                                    ))}
                                </div>
                                <button onClick={handleBulkUpload} disabled={savingBulk} className="flex items-center gap-2 bg-pink-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-pink-700 disabled:opacity-50">
                                    {savingBulk ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                            Uploading...
                                        </>
                                    ) : (
                                        <>
                                            <FiUpload size={18} />
                                            Upload All ({bulkImages.length})
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Gallery Grid */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Gallery Images ({gallery.length}/100)</h2>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            <AnimatePresence>
                                {gallery.map((img) => (
                                    <motion.div key={img.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative group">
                                        {editingImage?.id === img.id ? (
                                            <div className="bg-gray-50 rounded-xl p-2">
                                                <div className="relative w-full h-24 rounded-lg overflow-hidden bg-gray-200 mb-2">
                                                    <img src={editingImagePreview || editingImage.imageUrl} alt="Edit preview" className="w-full h-full object-cover" />
                                                    <button onClick={() => editImageRef.current?.click()} className="absolute bottom-1 right-1 bg-white/80 p-1 rounded-lg"><FiUpload size={12} /></button>
                                                </div>
                                                <input type="file" ref={editImageRef} accept="image/*" onChange={(e) => handleImageSelect(e, "edit")} className="hidden" />
                                                <input
                                                    type="text"
                                                    value={editingImage.caption}
                                                    onChange={(e) => setEditingImage({ ...editingImage, caption: e.target.value })}
                                                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded-lg mb-2"
                                                    placeholder="Caption"
                                                />
                                                <div className="flex gap-1">
                                                    <button onClick={() => handleUpdateImage(img.id)} disabled={savingImage} className="flex-1 p-1.5 bg-green-600 text-white rounded-lg text-xs"><FiCheck size={12} /></button>
                                                    <button onClick={() => { setEditingImage(null); setEditingImageFile(null); setEditingImagePreview(""); }} className="flex-1 p-1.5 bg-gray-500 text-white rounded-lg text-xs"><FiX size={12} /></button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="relative w-full h-28 rounded-xl overflow-hidden bg-gray-200">
                                                    <img src={img.imageUrl} alt={img.caption} className="w-full h-full object-cover" />
                                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                        <button onClick={() => { setEditingImage({ ...img }); setEditingImagePreview(""); }} className="p-2 bg-white rounded-full text-blue-600"><FiEdit2 size={14} /></button>
                                                        <button onClick={() => handleDeleteImage(img.id)} className="p-2 bg-white rounded-full text-red-500"><FiTrash2 size={14} /></button>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-gray-600 mt-1 text-center truncate">{img.caption}</p>
                                            </>
                                        )}
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                        {gallery.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                <BsImages size={48} className="mx-auto mb-3 opacity-50" />
                                <p>No images added yet</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}